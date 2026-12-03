import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ChartLine, FileUp, History, LayoutDashboard, Menu, Table2, UserCheck, X } from 'lucide-react'

/** Secciones del sistema que aparecen en el menú lateral. */
const SECCIONES = [
  { ruta: '/', texto: 'Resumen', icono: LayoutDashboard },
  { ruta: '/explorar', texto: 'Datos', icono: Table2 },
  { ruta: '/modelo', texto: 'Modelo', icono: ChartLine },
  { ruta: '/evaluar', texto: 'Evaluar cliente', icono: UserCheck },
  { ruta: '/lote', texto: 'Evaluación por lote', icono: FileUp },
  { ruta: '/historial', texto: 'Historial', icono: History },
]

function Enlaces({ alNavegar }) {
  return (
    <nav className="flex flex-col gap-0.5">
      {SECCIONES.map(({ ruta, texto, icono: Icono }) => (
        <NavLink
          key={ruta}
          to={ruta}
          end={ruta === '/'}
          onClick={alNavegar}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
              isActive ? 'bg-acento-claro font-medium text-marino' : 'text-gris hover:bg-suave hover:text-texto'
            }`
          }
        >
          <Icono className="h-4 w-4" strokeWidth={1.75} />
          {texto}
        </NavLink>
      ))}
    </nav>
  )
}

/**
 * Barra superior institucional (azul marino) y menú lateral.
 * En pantallas pequeñas el menú se abre con el botón de la barra superior.
 */
export default function Navegacion() {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between bg-marino px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setAbierto(true)} className="-ml-1 p-1 text-white/80 lg:hidden" aria-label="Abrir menú">
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-[15px] font-medium text-white">Sistema de Evaluación de Riesgo Crediticio</p>
        </div>
        <p className="hidden text-xs text-white/70 md:block">Dataset: Give Me Some Credit (Kaggle, 2011)</p>
      </header>

      <aside className="fixed top-14 bottom-0 left-0 hidden w-60 flex-col border-r border-borde bg-superficie px-3 py-5 lg:flex">
        <p className="mb-2 px-3 text-xs font-medium text-tenue">Navegación</p>
        <Enlaces />
        <p className="mt-auto px-3 text-xs leading-relaxed text-tenue">
          Proyecto final · Credit Fusion &amp; W. Cukierski (2011)
        </p>
      </aside>

      {abierto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-texto/40" onClick={() => setAbierto(false)} />
          <aside className="relative h-full w-72 bg-superficie px-3 py-4">
            <div className="mb-4 flex items-center justify-between px-3">
              <p className="text-sm font-medium">Navegación</p>
              <button onClick={() => setAbierto(false)} className="p-1 text-gris" aria-label="Cerrar menú">
                <X className="h-5 w-5" />
              </button>
            </div>
            <Enlaces alNavegar={() => setAbierto(false)} />
          </aside>
        </div>
      )}
    </>
  )
}
