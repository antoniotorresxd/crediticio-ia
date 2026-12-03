import { Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Explorar from './pages/Explorar'
import Modelo from './pages/Modelo'
import Evaluar from './pages/Evaluar'
import CargaMasiva from './pages/CargaMasiva'
import Historial from './pages/Historial'

function NoEncontrada() {
  return <p className="py-20 text-center text-slate-500">Página no encontrada.</p>
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="px-4 py-6 sm:px-6 lg:ml-64 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-7xl">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/explorar" element={<Explorar />} />
            <Route path="/modelo" element={<Modelo />} />
            <Route path="/evaluar" element={<Evaluar />} />
            <Route path="/lote" element={<CargaMasiva />} />
            <Route path="/historial" element={<Historial />} />
            <Route path="*" element={<NoEncontrada />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
