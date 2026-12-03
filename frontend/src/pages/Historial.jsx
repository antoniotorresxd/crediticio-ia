import { Fragment, useState } from 'react'
import { ChevronDown, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { RIESGO, VARIABLES, formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { BadgeRiesgo, Boton, Encabezado, Estado, Tarjeta } from '../components/ui'

/** Historial de evaluaciones individuales guardadas en SQLite. */
export default function Historial() {
  const { datos, cargando, error, recargar } = useDatos(() => api.historial())
  const [filtro, setFiltro] = useState('')
  const [abierta, setAbierta] = useState(null)

  const filas = (datos || []).filter((p) => !filtro || p.nivel === filtro)

  return (
    <>
      <Encabezado titulo="Historial de consultas" descripcion="Evaluaciones realizadas desde el formulario, de la más reciente a la más antigua.">
        <div className="flex gap-2">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)} className="entrada w-auto">
            <option value="">Todos los niveles</option>
            {Object.keys(RIESGO).map((n) => <option key={n} value={n}>Riesgo {n.toLowerCase()}</option>)}
          </select>
          <Boton variante="secundario" onClick={recargar}><RefreshCw className="h-4 w-4" /> Actualizar</Boton>
        </div>
      </Encabezado>

      <Tarjeta>
        <Estado cargando={cargando} error={error} recargar={recargar}>
          {filas.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No hay consultas todavía. <Link to="/evaluar" className="font-medium text-indigo-600">Evalúa un cliente</Link>.
            </div>
          ) : (
            <div className="-mx-5 overflow-x-auto">
              <table className="tabular w-full text-sm">
                <thead>
                  <tr className="border-y border-slate-100 bg-slate-50 text-left text-xs text-slate-500">
                    <th className="px-4 py-2.5 font-medium">#</th>
                    <th className="px-4 py-2.5 font-medium">Fecha</th>
                    <th className="px-4 py-2.5 font-medium">Edad</th>
                    <th className="px-4 py-2.5 font-medium">Ingreso</th>
                    <th className="px-4 py-2.5 font-medium">Probabilidad</th>
                    <th className="px-4 py-2.5 font-medium">Riesgo</th>
                    <th className="px-4 py-2.5 font-medium">Factor principal</th>
                    <th />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filas.map((p) => (
                    <Fragment key={p.id}>
                      <tr className="cursor-pointer hover:bg-slate-50/70" onClick={() => setAbierta(abierta === p.id ? null : p.id)}>
                        <td className="px-4 py-2.5 text-slate-400">{p.id}</td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">{p.fecha}</td>
                        <td className="px-4 py-2.5 text-slate-600">{formatoNumero(p.datos.age)}</td>
                        <td className="px-4 py-2.5 text-slate-600">{p.datos.MonthlyIncome == null ? '—' : `$${formatoNumero(p.datos.MonthlyIncome)}`}</td>
                        <td className="px-4 py-2.5 font-semibold" style={{ color: RIESGO[p.nivel].hex }}>{(p.probabilidad * 100).toFixed(1)} %</td>
                        <td className="px-4 py-2.5"><BadgeRiesgo nivel={p.nivel} /></td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">{p.factores[0]?.nombre}</td>
                        <td className="px-4 py-2.5 text-slate-400">
                          <ChevronDown className={`h-4 w-4 transition ${abierta === p.id ? 'rotate-180' : ''}`} />
                        </td>
                      </tr>
                      {abierta === p.id && (
                        <tr className="bg-slate-50/60">
                          <td colSpan={8} className="px-4 py-4">
                            <div className="grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-5">
                              {VARIABLES.map((v) => (
                                <div key={v.clave}>
                                  <p className="text-slate-400">{v.nombre}</p>
                                  <p className="font-medium text-slate-700">{p.datos[v.clave] == null ? 'Sin dato (mediana)' : formatoNumero(p.datos[v.clave], 3)}</p>
                                </div>
                              ))}
                            </div>
                            <p className="mt-3 text-xs text-slate-500">
                              Factores: {p.factores.map((f) => `${f.nombre} (${f.contribucion > 0 ? '+' : ''}${(f.contribucion * 100).toFixed(1)} pp)`).join(' · ')}
                              {' '}· Modelo: {p.modelo}
                            </p>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Estado>
      </Tarjeta>
    </>
  )
}
