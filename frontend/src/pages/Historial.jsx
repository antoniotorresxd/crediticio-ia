import { Fragment, useState } from 'react'
import { ChevronDown, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { RIESGO, VARIABLES, formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Boton, Encabezado, Estado, NivelRiesgo, Panel } from '../components/ui'

/** Historial de evaluaciones individuales guardadas en SQLite. */
export default function Historial() {
  const { datos, cargando, error, recargar } = useDatos(() => api.historial())
  const [filtro, setFiltro] = useState('')
  const [abierta, setAbierta] = useState(null)

  const filas = (datos || []).filter((p) => !filtro || p.nivel === filtro)

  return (
    <>
      <Encabezado titulo="Historial" descripcion="Evaluaciones individuales guardadas, de la más reciente a la más antigua. Haz clic en una fila para ver el detalle.">
        <div className="flex gap-2">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)} className="entrada w-auto">
            <option value="">Todos los niveles</option>
            {Object.keys(RIESGO).map((n) => <option key={n} value={n}>Riesgo {n.toLowerCase()}</option>)}
          </select>
          <Boton variante="secundario" onClick={recargar}><RefreshCw className="h-4 w-4" /> Actualizar</Boton>
        </div>
      </Encabezado>

      <Panel titulo="Consultas" subtitulo={datos ? `${filas.length} registros` : 'Cargando…'} sinRelleno>
        <Estado cargando={cargando} error={error} recargar={recargar}>
          {filas.length === 0 ? (
            <p className="py-12 text-center text-sm text-gris">
              No hay consultas todavía. <Link to="/evaluar" className="font-medium text-acento hover:underline">Evaluar un cliente</Link>
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="tabla">
                <thead>
                  <tr>
                    <th className="pl-5!">#</th>
                    <th>Fecha</th>
                    <th className="text-right!">Edad</th>
                    <th className="text-right!">Ingreso</th>
                    <th className="text-right!">Probabilidad</th>
                    <th>Riesgo</th>
                    <th>Factor principal</th>
                    <th className="pr-5!" />
                  </tr>
                </thead>
                <tbody>
                  {filas.map((p) => (
                    <Fragment key={p.id}>
                      <tr className="cursor-pointer hover:bg-suave" onClick={() => setAbierta(abierta === p.id ? null : p.id)}>
                        <td className="pl-5! text-tenue">{p.id}</td>
                        <td>{p.fecha}</td>
                        <td className="text-right">{formatoNumero(p.datos.age)}</td>
                        <td className="text-right">{p.datos.MonthlyIncome == null ? '—' : `$${formatoNumero(p.datos.MonthlyIncome)}`}</td>
                        <td className="text-right font-semibold" style={{ color: RIESGO[p.nivel].hex }}>{(p.probabilidad * 100).toFixed(1)} %</td>
                        <td><NivelRiesgo nivel={p.nivel} /></td>
                        <td className="text-gris">{p.factores[0]?.nombre}</td>
                        <td className="pr-5! text-tenue">
                          <ChevronDown className={`h-4 w-4 transition-transform ${abierta === p.id ? 'rotate-180' : ''}`} />
                        </td>
                      </tr>
                      {abierta === p.id && (
                        <tr className="bg-suave">
                          <td colSpan={8} className="px-5! py-4! whitespace-normal!">
                            <dl className="grid gap-x-8 gap-y-3 text-xs sm:grid-cols-2 lg:grid-cols-5">
                              {VARIABLES.map((v) => (
                                <div key={v.clave}>
                                  <dt className="text-gris">{v.nombre}</dt>
                                  <dd className="tabular mt-0.5 font-medium">{p.datos[v.clave] == null ? 'Sin dato (mediana)' : formatoNumero(p.datos[v.clave], 3)}</dd>
                                </div>
                              ))}
                            </dl>
                            <p className="mt-3 border-t border-borde pt-2.5 text-xs text-gris">
                              <span className="font-medium text-texto">Factores:</span>{' '}
                              {p.factores.map((f) => `${f.nombre} (${f.contribucion > 0 ? '+' : '−'}${Math.abs(f.contribucion * 100).toFixed(1)} pp)`).join(' · ')}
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
      </Panel>
    </>
  )
}
