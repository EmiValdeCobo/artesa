import { useCallback, useEffect, useRef, useState } from 'react';
import { CircleCheck, CloudOff, Coffee } from 'lucide-react';
import { API_URL, EVENTO_API_INALCANZABLE } from '../../api/client.js';
import { comprobarSalud, esperaDelIntento, UMBRAL_AVISO_MS } from '../../api/salud.js';
import { MODO_DEMO } from '../../config/demo.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { PuntosCarga } from './Skeleton.jsx';

// Aviso de "servidor despertando". En el hosting gratuito la API se apaga tras ~15 min sin uso y el
// primer pedido tarda hasta un minuto. Al cargar la app (y cuando una llamada falla por red, tiempo
// agotado o 502/503/504) se consulta /api/health; si tarda o falla, se avisa y se reintenta solo.
// Cuando responde: si no había sesión en memoria, se revalida la cookie para no obligar a reingresar.

const TEXTOS = {
  despertando: {
    Icono: Coffee, color: 'text-info-text', fondo: 'bg-info-soft',
    titulo: 'Despertando el servidor…',
    mensaje: MODO_DEMO
      ? 'La demo usa un plan gratuito que apaga la API tras un rato sin uso. El primer acceso puede tardar hasta un minuto; seguimos intentando por ti.'
      : 'El servidor está tardando en responder. Seguimos intentando por ti.',
  },
  'sin-respuesta': {
    Icono: CloudOff, color: 'text-warning-text', fondo: 'bg-warning-soft',
    titulo: 'El servidor no responde',
    mensaje: 'Puede que siga arrancando. Intenta de nuevo en un momento.',
  },
  listo: {
    Icono: CircleCheck, color: 'text-success-text', fondo: 'bg-success-soft',
    titulo: 'Servidor listo',
    mensaje: 'Ya puedes continuar.',
  },
};

export default function AvisoServidorDespertando() {
  const { usuario, recargarSesion } = useAuth();
  const [estado, setEstado] = useState('inactivo'); // inactivo | despertando | sin-respuesta | listo
  const ciclo = useRef(0);
  const enCurso = useRef(false);
  const temporizadores = useRef([]);
  const hayUsuario = useRef(Boolean(usuario));

  useEffect(() => { hayUsuario.current = Boolean(usuario); }, [usuario]);

  const limpiar = () => {
    temporizadores.current.forEach(clearTimeout);
    temporizadores.current = [];
  };
  const programar = (fn, ms) => { temporizadores.current.push(setTimeout(fn, ms)); };

  const verificar = useCallback(({ visible = false } = {}) => {
    limpiar();
    const id = ++ciclo.current;
    const vigente = () => ciclo.current === id;
    let mostrado = visible;
    enCurso.current = true;
    if (visible) setEstado('despertando');

    const intentar = async (intento) => {
      if (intento === 0 && !visible) {
        programar(() => { if (vigente()) { mostrado = true; setEstado('despertando'); } }, UMBRAL_AVISO_MS);
      }
      const ok = await comprobarSalud(`${API_URL}/health`);
      if (!vigente()) return;
      if (ok) {
        limpiar();
        enCurso.current = false;
        if (!mostrado) { setEstado('inactivo'); return; }
        setEstado('listo');
        if (!hayUsuario.current) recargarSesion().catch(() => {});
        programar(() => { if (vigente()) setEstado('inactivo'); }, 3000);
        return;
      }
      mostrado = true;
      const espera = esperaDelIntento(intento);
      if (espera == null) {
        enCurso.current = false;
        setEstado('sin-respuesta');
        return;
      }
      setEstado('despertando');
      programar(() => { if (vigente()) intentar(intento + 1); }, espera);
    };
    intentar(0);
  }, [recargarSesion]);

  useEffect(() => {
    verificar();
    // Un fallo de red a mitad de uso (p. ej. la API se durmió con la pestaña abierta) reinicia la
    // comprobación, salvo que ya haya una en curso: así no se reinicia la espera entre reintentos.
    const alFallar = () => { if (!enCurso.current) verificar(); };
    window.addEventListener(EVENTO_API_INALCANZABLE, alFallar);
    return () => {
      window.removeEventListener(EVENTO_API_INALCANZABLE, alFallar);
      ciclo.current += 1;
      enCurso.current = false;
      limpiar();
    };
  }, [verificar]);

  if (estado === 'inactivo') return null;
  const { Icono, color, fondo, titulo, mensaje } = TEXTOS[estado];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[110] flex justify-center p-3">
      <div role="status" aria-live="polite"
        className="anim-toast pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg border border-line bg-surface p-4 text-fg shadow-lg">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${fondo} ${color}`}>
          <Icono size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-label font-semibold">{titulo}</p>
          <p className="mt-0.5 text-body-sm text-fg-muted">{mensaje}</p>
          {estado !== 'listo' && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" className="btn-ghost btn-sm" onClick={() => verificar({ visible: true })}>
                Reintentar ahora
              </button>
              {estado === 'despertando' && (
                <span className="inline-flex items-center gap-2 text-body-sm text-fg-muted">
                  <PuntosCarga /> Reintentando
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
