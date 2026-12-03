/**
 * ui.jsx
 * Componentes visuales reutilizables: tarjetas, KPI, estados de carga/error,
 * encabezados de página y etiqueta de nivel de riesgo.
 */
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react'
import { RIESGO } from '../constantes'

export function Encabezado({ titulo, descripcion, children }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-slate-500">{descripcion}</p>}
      </div>
      {children}
    </div>
  )
}

export function Tarjeta({ titulo, subtitulo, children, className = '', accion }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {(titulo || accion) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">{titulo}</h2>
            {subtitulo && <p className="mt-0.5 text-xs text-slate-500">{subtitulo}</p>}
          </div>
          {accion}
        </div>
      )}
      {children}
    </section>
  )
}

export function Kpi({ titulo, valor, detalle, icono: Icono, color = 'indigo' }) {
  const colores = {
    indigo: 'bg-indigo-50 text-indigo-600',
    rose: 'bg-rose-50 text-rose-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
  }
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{titulo}</p>
        {Icono && (
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${colores[color]}`}>
            <Icono className="h-5 w-5" />
          </span>
        )}
      </div>
      <p className="tabular mt-3 text-3xl font-semibold tracking-tight text-slate-900">{valor}</p>
      {detalle && <p className="mt-1 text-xs text-slate-500">{detalle}</p>}
    </div>
  )
}

export function Cargando({ texto = 'Cargando datos…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
      {texto}
    </div>
  )
}

export function MensajeError({ mensaje, alReintentar }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center">
      <AlertTriangle className="h-5 w-5 shrink-0" />
      <p className="flex-1">{mensaje}</p>
      {alReintentar && (
        <button onClick={alReintentar} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 font-medium ring-1 ring-rose-200 hover:bg-rose-100">
          <RefreshCw className="h-4 w-4" /> Reintentar
        </button>
      )}
    </div>
  )
}

/** Envuelve el contenido de una página: muestra carga, error o el contenido. */
export function Estado({ cargando, error, recargar, children }) {
  if (cargando) return <Cargando />
  if (error) return <MensajeError mensaje={error} alReintentar={recargar} />
  return children
}

export function BadgeRiesgo({ nivel }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${RIESGO[nivel]?.clase}`}>
      {nivel}
    </span>
  )
}

export function Boton({ children, variante = 'primario', className = '', ...props }) {
  const estilos = {
    primario: 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm disabled:bg-indigo-300',
    secundario: 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:text-slate-300',
  }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed ${estilos[variante]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
