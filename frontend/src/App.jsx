import { Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Explorar from './pages/Explorar'
import Modelo from './pages/Modelo'
import Evaluar from './pages/Evaluar'
import CargaMasiva from './pages/CargaMasiva'
import Historial from './pages/Historial'

function NoEncontrada() {
  return <p className="py-20 font-serif text-gris italic">Página no encontrada.</p>
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="px-4 py-8 sm:px-8 lg:ml-72 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-6xl">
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
