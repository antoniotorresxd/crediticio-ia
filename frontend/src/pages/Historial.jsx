import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { RIESGO, VARIABLES, formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Boton, Encabezado, Estado, NivelRiesgo } from '../components/ui'

/** Sección 6: evaluaciones individuales guardadas en SQLite. */
export default function Historial() {
  const { datos, cargando, error, recargar } = useDatos(() => api.historial())
  const [filtro, setFiltro] = useState('')
  const [abierta, setAbierta] = useState(null)

  const filas = (datos || []).filter((p) => !filtro || p.nivel === filtro)

  return (
    <>
      <Encabezado numero={6} titulo="Registro de consultas"
        descripcion="Evaluaciones individuales almacenadas en la base de datos, ordenadas de la más reciente a la más antigua. Seleccione una fila para ver el detalle.">
        <div className="flex gap-2">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)} className="entrada w-auto">
            <option value="">Todos los niveles</option>
            {Object.keys(RIESGO).map((n) => <option key={n} value={n}>Riesgo {n.toLowerCase()}</option>)}
          </select>
          <Boton variante="secundario" onClick={recargar}>Actualizar</Boton>
        </div>
      </Encabezado>

      <Estado cargando={cargando} error={error} recargar={recargar}>
        {filas.length === 0 ? (
          <p className="border-y border-tinta py-12 text-center font-serif text-gris italic">
            No hay consultas registradas. <Link to="/evaluar" className="text-acento underline underline-offset-2">Realizar una evaluación</Link>.
          </p>
        ) : (
          <>
            <p className="mb-2 font-serif text-[15px]">
              <span className="font-semibold">Tabla 5.</span> <span className="italic">Consultas registradas (n = {filas.length})</span>
            </p>
            <div className="overflow-x-auto">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>N.º</th>
                    <th>Fecha y hora</th>
                    <th className="text-right!">Edad</th>
                    <th className="text-right!">Ingreso</th>
                    <th className="text-right!">Probabilidad</th>
                    <th>Riesgo</th>
                    <th>Factor principal</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filas.map((p) => (
                    <Fragment key={p.id}>
                      <tr className="cursor-pointer hover:bg-[#f4f1ea]" onClick={() => setAbierta(abierta === p.id ? null : p.id)}>
                        <td className="text-tenue">{p.id}</td>
                        <td>{p.fecha}</td>
                        <td className="text-right">{formatoNumero(p.datos.age)}</td>
                        <td className="text-right">{p.datos.MonthlyIncome == null ? '—' : formatoNumero(p.datos.MonthlyIncome)}</td>
                        <td className="text-right font-semibold" style={{ color: RIESGO[p.nivel].hex }}>{(p.probabilidad * 100).toFixed(1)} %</td>
                        <td><NivelRiesgo nivel={p.nivel} /></td>
                        <td className="text-gris">{p.factores[0]?.nombre}</td>
                        <td className="text-right text-xs text-acento">{abierta === p.id ? 'Ocultar' : 'Detalle'}</td>
                      </tr>
                      {abierta === p.id && (
                        <tr className="bg-hoja">
                          <td colSpan={8} className="px-6! py-4! whitespace-normal!">
                            <dl className="grid gap-x-8 gap-y-2 text-xs sm:grid-cols-2 lg:grid-cols-5">
                              {VARIABLES.map((v) => (
                                <div key={v.clave}>
                                  <dt className="text-gris">{v.nombre}</dt>
                                  <dd className="tabular font-medium">{p.datos[v.clave] == null ? 'Sin dato (mediana)' : formatoNumero(p.datos[v.clave], 3)}</dd>
                                </div>
                              ))}
                            </dl>
                            <p className="mt-3 border-t border-regla pt-2 text-xs text-gris">
                              <span className="font-medium text-tinta">Factores:</span>{' '}
                              {p.factores.map((f) => `${f.nombre} (${f.contribucion > 0 ? '+' : '−'}${Math.abs(f.contribucion * 100).toFixed(1)} pp)`).join('; ')}.
                              {' '}Modelo: {p.modelo}.
                            </p>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Estado>
    </>
  )
}
