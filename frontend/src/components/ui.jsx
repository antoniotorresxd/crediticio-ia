/**
 * ui.jsx
 * Componentes visuales reutilizables con estilo de informe académico:
 * encabezados de sección, figuras numeradas, cifras resumen, estados de
 * carga/error, nivel de riesgo y botones.
 */
import { RIESGO } from '../constantes'

/** Encabezado de cada página, numerado como una sección del informe. */
export function Encabezado({ numero, titulo, descripcion, children }) {
  return (
    <header className="mb-8 border-b border-tinta pb-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {numero && <p className="rotulo">Sección {numero}</p>}
          <h1 className="mt-1 font-serif text-[2rem] leading-tight font-semibold tracking-tight">{titulo}</h1>
          {descripcion && <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-gris">{descripcion}</p>}
        </div>
        {children}
      </div>
    </header>
  )
}

/** Subtítulo dentro de una página (equivale a un apartado 1.1, 1.2...). */
export function Apartado({ numero, titulo, children, className = '' }) {
  return (
    <section className={className}>
      <h2 className="mb-4 font-serif text-xl font-semibold">
        {numero && <span className="mr-2 text-tenue">{numero}</span>}
        {titulo}
      </h2>
      {children}
    </section>
  )
}

/**
 * Figura o tabla numerada. El pie va arriba ("Figura 3. Título") y una nota
 * opcional abajo, como en un artículo.
 */
export function Figura({ tipo = 'Figura', numero, titulo, nota, accion, children, className = '' }) {
  return (
    <figure className={`border border-regla bg-hoja px-5 pt-4 pb-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <figcaption className="font-serif text-[15px] leading-snug">
          {numero && <span className="font-semibold">{tipo} {numero}.</span>} <span className="italic">{titulo}</span>
        </figcaption>
        {accion}
      </div>
      {children}
      {nota && <p className="mt-4 border-t border-regla pt-2 text-xs leading-relaxed text-tenue">{nota}</p>}
    </figure>
  )
}

/** Fila de cifras resumen separadas por reglas finas (el hueco de 1px deja ver el color de la regla). */
export function Cifras({ children }) {
  return <div className="grid gap-px border-y border-tinta bg-regla sm:grid-cols-2 xl:grid-cols-4">{children}</div>
}

export function Cifra({ titulo, valor, detalle, color }) {
  return (
    <div className="bg-papel px-5 py-4">
      <p className="rotulo">{titulo}</p>
      <p className="tabular mt-2 font-serif text-[2rem] leading-none font-semibold" style={color ? { color } : undefined}>
        {valor}
      </p>
      {detalle && <p className="mt-2 text-xs text-gris">{detalle}</p>}
    </div>
  )
}

export function Cargando({ texto = 'Cargando datos…' }) {
  return (
    <div className="flex items-center gap-3 py-16 text-sm text-gris">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-regla border-t-acento" />
      <span className="italic">{texto}</span>
    </div>
  )
}

export function MensajeError({ mensaje, alReintentar }) {
  return (
    <div className="flex flex-col gap-3 border-l-2 border-alto bg-[#f5e9ea] px-4 py-3 text-sm text-alto sm:flex-row sm:items-center">
      <p className="flex-1"><span className="font-semibold">Error.</span> {mensaje}</p>
      {alReintentar && (
        <button onClick={alReintentar} className="self-start text-sm font-medium underline underline-offset-2 sm:self-auto">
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

/** Nivel de riesgo como texto con un pequeño marcador de color. */
export function NivelRiesgo({ nivel }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: RIESGO[nivel]?.hex }}>
      <span className="h-2 w-2" style={{ background: RIESGO[nivel]?.hex }} />
      {nivel}
    </span>
  )
}

export function Boton({ children, variante = 'primario', className = '', ...props }) {
  const estilos = {
    primario: 'bg-acento text-white hover:bg-[#162b47] disabled:bg-[#8a9bb1]',
    secundario: 'border border-regla bg-hoja text-tinta hover:border-gris disabled:text-tenue disabled:hover:border-regla',
  }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[2px] px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${estilos[variante]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
