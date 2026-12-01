import { ErrorApi } from '../errors/ErrorApi.js';
import { traducirError } from '../errors/traducirError.js';
import { registrarError } from '../errors/registro.js';

// '/api' usa el mismo dominio (proxy de Vite, Nginx o rewrite de Vercel/Netlify);
// una URL absoluta (https://…/api) llama directo al backend.
export const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const TIMEOUT_MS = 20000;

// Evento global que avisa que la sesión venció a mitad de uso (lo escuchan AuthContext y las notificaciones).
export const EVENTO_SESION_EXPIRADA = 'artesa:sesion-expirada';
// Evento global: la API no respondió (red, tiempo agotado o proxy sin backend). Lo escucha el aviso
// de servidor despertando, útil cuando el hosting gratuito apaga la API por inactividad.
export const EVENTO_API_INALCANZABLE = 'artesa:api-inalcanzable';
const STATUS_SIN_BACKEND = new Set([502, 503, 504]);
// En estas rutas un 401 es esperado (credenciales, arranque sin sesión, cierre de sesión): no es "sesión vencida".
const RUTAS_401_ESPERADO = /\/auth\/(login|me|logout)$/;

// Convierte el fallo en un ErrorApi: su `message` ya es el texto para el usuario, y el detalle
// técnico (estado, endpoint, texto crudo del servidor) va al registro, nunca a la pantalla.
function construirError(datos) {
  const error = new ErrorApi(datos);
  error.usuario = traducirError(error);
  error.message = error.usuario.mensajeCompleto;

  const esperado = error.status === 401 && RUTAS_401_ESPERADO.test(error.endpoint);
  if (!esperado) registrarError(error);
  if (error.usuario.id === 'SESION_EXPIRADA' && !esperado && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENTO_SESION_EXPIRADA));
  }
  const sinBackend = datos.tipoFallo === 'red' || datos.tipoFallo === 'timeout' || STATUS_SIN_BACKEND.has(datos.status);
  if (sinBackend && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENTO_API_INALCANZABLE));
  }
  return error;
}

async function request(endpoint, options = {}) {
  const { timeout = TIMEOUT_MS, signal: senalExterna, conMeta = false, ...resto } = options;
  const metodo = (resto.method || 'GET').toUpperCase();
  const headers = {
    'Content-Type': 'application/json',
    ...resto.headers,
  };

  // Tiempo máximo de espera, combinado con una posible cancelación pedida por quien llama.
  const controlador = new AbortController();
  let vencido = false;
  const temporizador = setTimeout(() => { vencido = true; controlador.abort(); }, timeout);
  const cancelar = () => controlador.abort();
  senalExterna?.addEventListener('abort', cancelar, { once: true });

  let response;
  let data = null;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...resto,
      headers,
      credentials: 'include',
      signal: controlador.signal,
    });
    data = await response.json().catch(() => null);
  } catch (causa) {
    if (senalExterna?.aborted) throw causa; // cancelación voluntaria: no es un error que mostrar
    throw construirError({ endpoint, metodo, tipoFallo: vencido ? 'timeout' : 'red', causa });
  } finally {
    clearTimeout(temporizador);
    senalExterna?.removeEventListener('abort', cancelar);
  }
  if (vencido) throw construirError({ endpoint, metodo, tipoFallo: 'timeout' });

  if (!response.ok) {
    // Texto crudo del backend: solo sirve para traducir y para el registro. No se muestra.
    const mensajeServidor = (typeof data?.error === 'string' ? data.error : data?.error?.message)
      || data?.message || '';
    throw construirError({
      endpoint,
      metodo,
      status: response.status,
      mensajeServidor,
      codigo: typeof data?.codigo === 'string' ? data.codigo : null,
      detalles: Array.isArray(data?.detalles) ? data.detalles : [],
    });
  }

  // Con `conMeta` también se devuelven los headers de paginación del backend (X-Page, X-Total…).
  return conMeta ? { data, meta: leerMetaPaginacion(response.headers) } : data;
}

function leerMetaPaginacion(headers) {
  const total = headers.get('X-Total');
  if (total == null) return null;
  return {
    page: Number(headers.get('X-Page')),
    limit: Number(headers.get('X-Limit')),
    total: Number(total),
    totalPages: Number(headers.get('X-Total-Pages')),
    hasNext: headers.get('X-Has-Next-Page') === 'true',
  };
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
  // GET paginado: devuelve { data, meta } con los headers X-* (meta es null si el endpoint no pagina).
  getConMeta: (endpoint, options) => request(endpoint, { ...options, method: 'GET', conMeta: true }),
  post: (endpoint, body, options) => request(endpoint, { ...options, method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body, options) => request(endpoint, { ...options, method: 'PUT', body: JSON.stringify(body) }),
  patch: (endpoint, body, options) => request(endpoint, { ...options, method: 'PATCH', body: JSON.stringify(body) }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' }),
};
