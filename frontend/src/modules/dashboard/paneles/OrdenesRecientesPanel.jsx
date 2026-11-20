import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Coffee, ReceiptText, Store } from 'lucide-react';
import AvisoError from '../../../components/feedback/AvisoError.jsx';
import EstadoBadge from '../../../components/feedback/EstadoBadge.jsx';
import Table from '../../../components/ui/Table.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';
import { Cargando, Panel, Vacio } from '../components/Panel.jsx';
import { formatoDinero, formatoEntero } from '../../../utils/formato.js';
import { useDashboardData } from '../hooks/useDashboardData.js';

const METODOS = { EFECTIVO: 'Efectivo', TARJETA: 'Tarjeta', BITCOIN_CHIVO: 'Bitcoin', TRANSFERENCIA: 'Transferencia', MIXTO: 'Mixto' };
const CANALES = { MOSTRADOR: 'Mostrador', PARA_LLEVAR: 'Para llevar', DELIVERY: 'Delivery' };
const ESTADOS = { EMITIDA: ['exito', 'Completada'], ANULADA: ['error', 'Anulada'] };

// "2026-11-19 14:05" (ya en hora del negocio) → "14:05" si es hoy, "19 nov · 14:05" si no.
function cuando(fechaLocal, hoyISO) {
  const [dia, hora] = fechaLocal.split(' ');
  if (dia === hoyISO) return hora;
  const [a, m, d] = dia.split('-').map(Number);
  return `${new Date(a, m - 1, d).toLocaleDateString('es-SV', { day: 'numeric', month: 'short' }).replace('.', '')} · ${hora}`;
}

const quien = (o) => o.cliente || CANALES[o.canal] || 'Consumidor final';

// Últimas ventas del alcance. Tabla compacta desde sm; tarjetas apiladas en móvil.
// Cada fila abre el detalle en el historial (mismo modal, sin duplicarlo) si el rol puede verlo.
export default function OrdenesRecientesPanel({ cols, orden, sucursal, hoyISO }) {
  const { tiene } = useAuth();
  const navigate = useNavigate();
  const puedeHistorial = tiene('POS_COBRAR');
  const params = useMemo(() => ({ limite: 8, ...(sucursal ? { sucursal } : {}) }), [sucursal]);
  const { datos, error, cargando, recargar } = useDashboardData('/dashboard/ordenes-recientes', params, { intervalo: 60000 });

  const abrir = (o) => puedeHistorial && navigate(`/pos/ventas?venta=${encodeURIComponent(o.id)}`);
  const alTeclear = (e, o) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(o); } };
  const filaProps = (o) => (puedeHistorial ? {
    role: 'link', tabIndex: 0, onClick: () => abrir(o), onKeyDown: (e) => alTeclear(e, o),
    'aria-label': `Ver detalle de ${o.comprobante}, ${formatoDinero(o.total)}`,
    className: 'cursor-pointer transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none',
  } : {});

  let cuerpo;
  if (cargando) cuerpo = <Cargando lineas={6} texto="Cargando órdenes recientes" />;
  else if (!datos) cuerpo = <AvisoError error={error} onReintentar={recargar} />;
  else if (datos.estado === 'sin_sucursal') cuerpo = <Vacio Icono={Store} titulo="Sin sucursal asignada" texto="Pide a una persona administradora que te asigne una." />;
  else if (datos.estado === 'sin_datos') cuerpo = <Vacio Icono={Coffee} titulo="Aún no hay ventas" texto="Las órdenes aparecerán aquí en cuanto se cobre la primera." />;
  else {
    const varias = datos.sucursales.length > 1;
    const badge = (o) => { const [tipo, texto] = ESTADOS[o.estado] ?? ['info', o.estado]; return <EstadoBadge tipo={tipo}>{texto}</EstadoBadge>; };

    const columnas = [
      {
        clave: 'comprobante',
        titulo: 'N° de orden',
        ordenable: false,
        render: (o) => (
          puedeHistorial ? (
            <Link to={`/pos/ventas?venta=${encodeURIComponent(o.id)}`} className="num whitespace-nowrap font-medium text-fg hover:underline">
              {o.comprobante}
            </Link>
          ) : (
            <span className="num whitespace-nowrap font-medium">{o.comprobante}</span>
          )
        ),
      },
      {
        clave: 'hora',
        titulo: 'Hora',
        ordenable: false,
        render: (o) => (
          <time dateTime={o.fecha} className="num whitespace-nowrap text-fg-muted">
            {cuando(o.fechaLocal, hoyISO)}
          </time>
        ),
      },
      {
        clave: 'cliente',
        titulo: 'Cliente',
        ordenable: false,
        render: (o) => (
          <div className="max-w-48">
            <p className="truncate" title={quien(o)}>{quien(o)}</p>
            {varias && <p className="truncate text-label-sm text-fg-muted">{o.sucursal}</p>}
          </div>
        ),
      },
      {
        clave: 'items',
        titulo: 'Ítems',
        alinear: 'right',
        ordenable: false,
        render: (o) => <span className="num tabular-nums">{formatoEntero(o.items)}</span>,
      },
      {
        clave: 'metodoPago',
        titulo: 'Pago',
        ordenable: false,
        render: (o) => <span className="whitespace-nowrap text-fg-muted">{METODOS[o.metodoPago] ?? '—'}</span>,
      },
      {
        clave: 'estado',
        titulo: 'Estado',
        ordenable: false,
        render: (o) => badge(o),
      },
      {
        clave: 'total',
        titulo: 'Total',
        alinear: 'right',
        ordenable: false,
        render: (o) => (
          <span className={`num whitespace-nowrap font-semibold ${o.estado === 'ANULADA' ? 'text-fg-muted line-through' : ''}`}>
            {formatoDinero(o.total)}
          </span>
        ),
      },
    ];

    cuerpo = (
      <>
        {/* Móvil: tarjetas */}
        <ul className="divide-y divide-line sm:hidden">
          {datos.ordenes.map((o) => (
            <li key={o.id} {...filaProps(o)} className={`-mx-2 rounded-md px-2 py-3 ${filaProps(o).className ?? ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="num truncate text-body font-semibold">{o.comprobante}</p>
                  <p className="truncate text-label-sm text-fg-muted">
                    {cuando(o.fechaLocal, hoyISO)} · {quien(o)}{varias ? ` · ${o.sucursal}` : ''}
                  </p>
                </div>
                <p className={`num whitespace-nowrap text-body font-semibold ${o.estado === 'ANULADA' ? 'text-fg-muted line-through' : ''}`}>{formatoDinero(o.total)}</p>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-label-sm text-fg-muted">
                <span>{formatoEntero(o.items)} ítems · {METODOS[o.metodoPago] ?? '—'}</span>
                {badge(o)}
              </div>
            </li>
          ))}
        </ul>
        {/* sm+: tabla compacta */}
        <div className="hidden sm:block">
          <Table
            columnas={columnas}
            filas={datos.ordenes}
            idFila="id"
            idTabla="dashboard_ordenes_recientes"
            paginacion={false}
            scrollVertical={false}
            horizontal={true}
            minAncho="min-w-full"
            apilarEnMovil={false}
            etiqueta={`Últimas ${datos.ordenes.length} ventas`}
          />
        </div>
      </>
    );
  }

  const verTodas = puedeHistorial && datos?.estado === 'ok' && (
    <Link to="/pos/ventas" className="inline-flex items-center gap-1 rounded-md text-label font-medium text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2">
      Ver todas <ArrowRight size={14} aria-hidden="true" />
    </Link>
  );

  return (
    <Panel titulo="Órdenes recientes" icono={ReceiptText} cols={cols} orden={orden} acciones={verTodas}>
      {datos && error && <AvisoError className="mb-4" error={error} onReintentar={recargar} />}
      {cuerpo}
      {datos?.estado === 'ok' && datos.modo === 'propio' && <p className="mt-3 border-t border-line pt-3 text-label-sm text-fg-muted">Solo se muestran las ventas que cobraste tú.</p>}
    </Panel>
  );
}
