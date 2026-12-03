import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

/** Secciones del sistema, numeradas como los capítulos de un informe. */
export const SECCIONES = [
  { ruta: '/', numero: 1, texto: 'Panorama general' },
  { ruta: '/explorar', numero: 2, texto: 'Exploración de datos' },
  { ruta: '/modelo', numero: 3, texto: 'Modelo predictivo' },
  { ruta: '/evaluar', numero: 4, texto: 'Evaluación individual' },
  { ruta: '/lote', numero: 5, texto: 'Evaluación por lote' },
  { ruta: '/historial', numero: 6, texto: 'Registro de consultas' },
]

function Titulo() {
  return (
    <div>
      <p className="rotulo">Proyecto final</p>
      <p className="mt-2 font-serif text-xl leading-snug font-semibold text-tinta">
        Evaluación de Riesgo Crediticio
      </p>
      <p className="mt-1 font-serif text-sm text-gris italic">Análisis del conjunto «Give Me Some Credit»</p>
    </div>
  )
}

function Indice({ alNavegar }) {
  return (
    <nav className="mt-8">
      <p className="rotulo mb-2">Contenido</p>
      <ol className="border-t border-regla">
        {SECCIONES.map(({ ruta, numero, texto }) => (
          <li key={ruta} className="border-b border-regla">
            <NavLink
              to={ruta}
              end={ruta === '/'}
              onClick={alNavegar}
              className={({ isActive }) =>
                `-ml-px flex items-baseline gap-3 border-l-2 py-2.5 pl-3 text-sm transition-colors ${
                  isActive ? 'border-acento font-medium text-acento' : 'border-transparent text-gris hover:text-tinta'
                }`
              }
            >
              <span className="tabular w-4 font-serif text-tenue">{numero}.</span>
              {texto}
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  )
}

function Fuente() {
  return (
    <p className="text-xs leading-relaxed text-tenue">
      <span className="font-medium text-gris">Fuente de datos:</span> Credit Fusion &amp; W. Cukierski (2011).
      <em> Give Me Some Credit</em>. Kaggle.
    </p>
  )
}

/** Índice lateral fijo en escritorio; en móvil se abre desde la barra superior. */
export default function Sidebar() {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-regla bg-hoja px-7 py-8 lg:flex">
        <Titulo />
        <Indice />
        <div className="mt-auto"><Fuente /></div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-regla bg-hoja px-4 py-3 lg:hidden">
        <p className="font-serif font-semibold">Evaluación de Riesgo Crediticio</p>
        <button onClick={() => setAbierto(true)} className="p-1.5 text-gris" aria-label="Abrir índice">
          <Menu className="h-5 w-5" />
        </button>
      </header>
      {abierto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-tinta/30" onClick={() => setAbierto(false)} />
          <aside className="relative flex h-full w-80 flex-col bg-hoja px-7 py-8">
            <button onClick={() => setAbierto(false)} className="absolute top-4 right-4 p-1 text-gris" aria-label="Cerrar índice">
              <X className="h-5 w-5" />
            </button>
            <Titulo />
            <Indice alNavegar={() => setAbierto(false)} />
            <div className="mt-auto"><Fuente /></div>
          </aside>
        </div>
      )}
    </>
  )
}
