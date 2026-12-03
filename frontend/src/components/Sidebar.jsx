import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { BrainCircuit, ClipboardList, FileUp, History, LayoutDashboard, Menu, Table2, TrendingUp, X } from 'lucide-react'

const ENLACES = [
  { ruta: '/', texto: 'Dashboard', icono: LayoutDashboard },
  { ruta: '/explorar', texto: 'Explorar datos', icono: Table2 },
  { ruta: '/modelo', texto: 'Modelo', icono: BrainCircuit },
  { ruta: '/evaluar', texto: 'Evaluar cliente', icono: ClipboardList },
  { ruta: '/lote', texto: 'Carga masiva', icono: FileUp },
  { ruta: '/historial', texto: 'Historial', icono: History },
]

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
        <TrendingUp className="h-5 w-5 text-white" />
      </div>
      <div className="leading-tight">
        <p className="font-semibold text-white">CrediRiesgo</p>
        <p className="text-xs text-slate-400">Evaluación crediticia</p>
      </div>
    </div>
  )
}

function Navegacion({ alNavegar }) {
  return (
    <nav className="mt-8 flex flex-col gap-1">
      {ENLACES.map(({ ruta, texto, icono: Icono }) => (
        <NavLink
          key={ruta}
          to={ruta}
          end={ruta === '/'}
          onClick={alNavegar}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          <Icono className="h-4.5 w-4.5" />
          {texto}
        </NavLink>
      ))}
    </nav>
  )
}

/** Barra lateral fija en escritorio y menú desplegable en móvil. */
export default function Sidebar() {
  const [abierto, setAbierto] = useState(false)

  return (
    <>
      {/* Escritorio */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-slate-900 px-4 py-6 lg:flex">
        <Logo />
        <Navegacion />
        <p className="mt-auto px-3 text-xs text-slate-500">Dataset: Give Me Some Credit (Kaggle)</p>
      </aside>

      {/* Móvil: barra superior */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-slate-900 px-4 py-3 lg:hidden">
        <Logo />
        <button onClick={() => setAbierto(true)} className="rounded-lg p-2 text-slate-300 hover:bg-white/10" aria-label="Abrir menú">
          <Menu className="h-6 w-6" />
        </button>
      </header>
      {abierto && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setAbierto(false)} />
          <aside className="relative h-full w-72 bg-slate-900 px-4 py-6">
            <div className="flex items-start justify-between">
              <Logo />
              <button onClick={() => setAbierto(false)} className="rounded-lg p-1 text-slate-300 hover:bg-white/10" aria-label="Cerrar menú">
                <X className="h-5 w-5" />
              </button>
            </div>
            <Navegacion alNavegar={() => setAbierto(false)} />
          </aside>
        </div>
      )}
    </>
  )
}
