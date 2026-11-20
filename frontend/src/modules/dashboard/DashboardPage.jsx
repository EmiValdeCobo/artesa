import { useMemo, useState } from 'react';
import FilaIndicadores from './components/FilaIndicadores.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import AlertasPanel from './paneles/AlertasPanel.jsx';
import TopProductosPanel from './paneles/TopProductosPanel.jsx';
import VentasDiariasPanel from './paneles/VentasDiariasPanel.jsx';
import OrdenesRecientesPanel from './paneles/OrdenesRecientesPanel.jsx';
import { fechaISODelNegocio, fechaNegocio, horaNegocio, saludoPorHora } from '../../utils/formato.js';
import { PERMISOS_ALERTAS, PERMISOS_TOP, PERMISOS_VENTAS } from './lib/permisos.js';
import { useAhora } from '../../hooks/useAhora.js';
import './dashboard.css';
import { CalendarDays } from "lucide-react";
import { ICONOS } from "../../config/iconos.js";
import { Select } from '../../components/ui/index.js';
import EncabezadoPagina from '../../components/display/EncabezadoPagina.jsx';


/* Inicio. Indicadores (derivados de los bloques) + rejilla de 12 columnas: cada bloque es un objeto en PANELES con los permisos que lo habilitan.
   Para sumar una gráfica nueva basta otro objeto con su componente; si el usuario no tiene ninguno de sus
   permisos, el bloque ni se pide ni se pinta (y el servidor igual respondería 403). */
const PANELES = [
  { id: 'ventas', permisos: PERMISOS_VENTAS, Componente: VentasDiariasPanel },
  { id: 'top', permisos: PERMISOS_TOP, Componente: TopProductosPanel },
  { id: 'ordenes', permisos: PERMISOS_VENTAS, Componente: OrdenesRecientesPanel },
  { id: 'alertas', permisos: PERMISOS_ALERTAS, Componente: AlertasPanel },
];

// Ancho de cada bloque según cuáles tiene el usuario: sin ventas, las notificaciones pasan al lugar principal.
function anchos(ids) {
  const tiene = (id) => ids.includes(id);
  if (tiene('ventas')) return { ventas: tiene('top') ? 8 : 12, top: 4, ordenes: 12, alertas: 12 };
  return { top: tiene('alertas') ? 4 : 12, alertas: tiene('top') ? 8 : 12 };
}

export default function DashboardPage() {
  const { usuario, tiene } = useAuth();
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState('');
  const visibles = PANELES.filter((p) => p.permisos.some(tiene));
  const ancho = anchos(visibles.map((p) => p.id));
  const sinVentas = !visibles.some((p) => p.id === 'ventas');
  const conAlertas = visibles.some((p) => p.id === 'alertas');
  // Lo que los bloques ya cargaron, para la fila de indicadores (sin peticiones extra).
  const [resumenVentas, setResumenVentas] = useState(null);
  const [resumenAlertas, setResumenAlertas] = useState(null);
  const avisos = { ventas: setResumenVentas, alertas: setResumenAlertas };
  const sucursales = useMemo(() => {
    if (!Array.isArray(usuario?.sucursales) || usuario.sucursales.length === 0) return [];
    return usuario.sucursales
      .map((s, idx) => {
        if (typeof s === 'string') return { id: idx + 1, nombre: s };
        return { id: s.id_sucursal ?? s.id ?? idx + 1, nombre: s.nombre };
      })
      .filter((s) => Boolean(s.nombre));
  }, [usuario?.sucursales]);

  const puedeVerTodas = tiene('DASH_TODAS_SUCURSALES') || sucursales.length > 1;
  const idSucursalFiltro = sucursalSeleccionada ? Number(sucursalSeleccionada) : undefined;

  const ahora = useAhora(60000); // el saludo y la fecha cambian solos (mañana → tarde → noche, y de día a medianoche)
  const fecha = fechaNegocio(ahora);
  const fechaISO = fechaISODelNegocio(ahora);

  return (
    <div className="tema-dashboard space-y-6">
      <EncabezadoPagina
        seccion="Operación · Inicio"
        titulo={`${saludoPorHora(horaNegocio(ahora))}, ${usuario?.username ?? 'Usuario'}.`}
        descripcion={(
          <span className="inline-flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
            <time dateTime={fechaISO}>{fecha}</time>
          </span>
        )}
        acciones={(
        <div className="flex w-full flex-col sm:w-auto sm:min-w-64">
          <label
            htmlFor="selector-sucursal-dashboard"
            id="sucursales-label"
            className="mb-1.5 block text-label text-fg"
          >
            Sucursal
          </label>
          {sucursales.length > 0 ? (
            <div className="relative w-full max-w-xs">
              <ICONOS.sucursal aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 size-4 text-fg-muted" />
              <Select
                id="selector-sucursal-dashboard"
                aria-label="Seleccionar sucursal"
                className="pl-9"
                value={sucursalSeleccionada}
                onChange={(e) => setSucursalSeleccionada(e.target.value)}
                placeholder={puedeVerTodas ? 'Todas las sucursales' : ''}
                opciones={sucursales.map((s) => ({ valor: String(s.id), texto: s.nombre }))}
              />
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-muted px-3 py-1 text-label text-fg-muted">
              <ICONOS.sucursal aria-hidden="true" className="size-3.5 text-fg-muted" />
              Sin sucursal asignada
            </div>
          )}
        </div>
        )}
      />
      <FilaIndicadores ventas={resumenVentas} alertas={resumenAlertas} conVentas={!sinVentas} conAlertas={conAlertas} />
      <div className="grid grid-cols-12 gap-4" data-zona="graficas">
        {visibles.length ? (
          visibles.map(({ id, Componente }, i) => (
            <Componente
              key={id}
              orden={i}
              cols={ancho[id]}
              titulo={sinVentas ? 'Notificaciones de tu área' : 'Alertas'}
              sucursal={idSucursalFiltro}
              onResumen={avisos[id]}
              hoyISO={fechaISO}
            />
          ))
        ) : (
          <div className="col-span-12 flex min-h-56 items-center justify-center rounded-lg border border-dashed border-line px-6 text-center text-body text-fg-muted">
            Tu rol no tiene bloques asignados en el inicio. Si los necesitas, pídelos a una persona administradora.
          </div>
        )}
      </div>
    </div>
  );
}
