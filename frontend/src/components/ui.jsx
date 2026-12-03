/**
 * ui.jsx
 * Componentes visuales reutilizables del panel: encabezado de página, paneles,
 * tarjetas de indicadores, estados de carga/error, nivel de riesgo y botones.
 */
import { AlertCircle, Loader2 } from 'lucide-react'
import { RIESGO } from '../constantes'

/** Título y descripción de cada página, con acciones opcionales a la derecha. */
export function Encabezado({ titulo, descripcion, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
        {descripcion && <p className="mt-1 max-w-3xl text-sm text-gris">{descripcion}</p>}
      </div>
      {children}
    </div>
  )
}

/** Panel blanco con título, subtítulo, acción opcional y nota al pie. */
export function Panel({ titulo, subtitulo, accion, nota, children, className = '', sinRelleno = false }) {
  return (
    <section className={`rounded-lg border border-borde bg-superficie ${className}`}>
      {(titulo || accion) && (
        <div className="flex items-start justify-between gap-4 border-b border-borde px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold">{titulo}</h2>
            {subtitulo && <p className="mt-0.5 text-xs text-gris">{subtitulo}</p>}
          </div>
          {accion}
        </div>
      )}
      <div className={sinRelleno ? '' : 'p-5'}>{children}</div>
      {nota && <p className="border-t border-borde px-5 py-2.5 text-xs leading-relaxed text-tenue">{nota}</p>}
    </section>
  )
}

/** Tarjeta de indicador clave (KPI). */
export function Indicador({ titulo, valor, detalle, icono: Icono, color }) {
  return (
    <div className="rounded-lg border border-borde bg-superficie px-5 py-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gris">{titulo}</p>
        {Icono && <Icono className="h-4 w-4 text-tenue" strokeWidth={1.75} />}
      </div>
      <p className="tabular mt-2 text-[28px] leading-none font-semibold tracking-tight" style={color ? { color } : undefined}>
        {valor}
      </p>
      {detalle && <p className="mt-2 text-xs text-gris">{detalle}</p>}
    </div>
  )
}

export function Cargando({ texto = 'Cargando datos…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-gris">
      <Loader2 className="h-4 w-4 animate-spin text-acento" />
      {texto}
    </div>
  )
}

export function MensajeError({ mensaje, alReintentar }) {
  return (
    <div className="flex flex-col gap-3 rounded-md border border-alto/30 bg-[#fbe9e7] px-4 py-3 text-sm text-alto sm:flex-row sm:items-center">
      <AlertCircle className="h-4 w-4 shrink-0" />
      <p className="flex-1">{mensaje}</p>
      {alReintentar && (
        <button onClick={alReintentar} className="self-start font-medium underline underline-offset-2 sm:self-auto">
          Reintentar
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

/** Etiqueta del nivel de riesgo con fondo tenue del mismo color. */
export function NivelRiesgo({ nivel }) {
  const c = RIESGO[nivel]
  return (
    <span className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium" style={{ color: c?.hex, background: c?.fondo }}>
      {nivel}
    </span>
  )
}

export function Boton({ children, variante = 'primario', className = '', ...props }) {
  const estilos = {
    primario: 'bg-acento text-white hover:bg-marino disabled:bg-acento/50',
    secundario: 'border border-borde bg-superficie text-texto hover:bg-suave disabled:text-tenue disabled:hover:bg-superficie',
  }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${estilos[variante]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
