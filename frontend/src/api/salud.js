// Comprobación de salud de la API (GET /api/health) para el aviso de "servidor despertando".
// En el hosting gratuito la API se apaga tras un rato sin uso y el primer pedido tarda ~1 min.

// Esperas entre reintentos automáticos (ms). Suman ~2 min, más que un arranque en frío típico.
export const ESPERAS_REINTENTO = [3000, 5000, 8000, 10000, 15000, 15000, 15000, 15000, 15000, 15000];
// Si la primera respuesta tarda más que esto, se muestra el aviso (en local nunca aparece).
export const UMBRAL_AVISO_MS = 2500;
const TIMEOUT_SALUD_MS = 10000;

export const esperaDelIntento = (intento) => ESPERAS_REINTENTO[intento] ?? null;

// true si la API y su base responden; false ante red caída, tiempo agotado o 5xx del proxy/hosting.
// Usa fetch directo (no api/client.js) para no registrar ni notificar cada intento fallido.
export async function comprobarSalud(url, { fetchFn = globalThis.fetch, timeout = TIMEOUT_SALUD_MS } = {}) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), timeout);
  try {
    const respuesta = await fetchFn(url, { cache: 'no-store', signal: controlador.signal });
    return respuesta.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(temporizador);
  }
}
