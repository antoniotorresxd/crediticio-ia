import { CheckCircle2 } from 'lucide-react'
import { api } from '../api'
import { formatoNumero, formatoPorcentaje } from '../constantes'
import { useDatos } from '../hooks'
import { Encabezado, Estado, Tarjeta } from '../components/ui'
import { CurvaRoc, GraficaImportancia, MatrizConfusion } from '../components/graficas'

const METRICAS = [
  ['accuracy', 'Exactitud (accuracy)', 'Porcentaje total de predicciones correctas.'],
  ['precision', 'Precisión', 'De los marcados como morosos, cuántos realmente lo son.'],
  ['recall', 'Sensibilidad (recall)', 'De los morosos reales, cuántos detecta el modelo.'],
  ['f1', 'F1-score', 'Media armónica entre precisión y sensibilidad.'],
  ['roc_auc', 'ROC-AUC', 'Capacidad de ordenar clientes de mayor a menor riesgo (1 = perfecto).'],
]

/** Página del modelo: métricas, matriz de confusión, curva ROC, importancia y comparación. */
export default function Modelo() {
  const { datos: m, cargando, error, recargar } = useDatos(() => api.metricas())

  return (
    <>
      <Encabezado titulo="Modelo de Machine Learning"
        descripcion="Evaluado sobre el 20 % de los datos reservado como conjunto de prueba (división estratificada)." />
      <Estado cargando={cargando} error={error} recargar={recargar}>
        {m && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl bg-slate-900 px-5 py-4 text-sm text-slate-300">
              <span className="flex items-center gap-2 font-medium text-white">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" /> Modelo elegido: {m.modelo_elegido}
              </span>
              <span>Criterio: mayor {m.criterio}</span>
              <span>Entrenamiento: {formatoNumero(m.registros_entrenamiento)} · Prueba: {formatoNumero(m.registros_prueba)}</span>
              <span>Entrenado: {new Date(m.fecha_entrenamiento).toLocaleString('es-MX')}</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {METRICAS.map(([clave, titulo, ayuda]) => (
                <div key={clave} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <p className="text-xs font-medium text-slate-500">{titulo}</p>
                  <p className="tabular mt-2 text-2xl font-semibold text-slate-900">
                    {clave === 'roc_auc' ? m[clave].toFixed(3) : formatoPorcentaje(m[clave])}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-slate-400">{ayuda}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Tarjeta titulo="Curva ROC" subtitulo="Comparación de ambos modelos contra un clasificador aleatorio">
                <CurvaRoc curvas={m.curvas_roc} />
              </Tarjeta>
              <Tarjeta titulo="Matriz de confusión" subtitulo={`${m.modelo_elegido} · umbral de clasificación ${m.umbral_clasificacion}`}>
                <MatrizConfusion matriz={m.matriz_confusion} />
                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  Al usar <code>class_weight="balanced"</code> el modelo prioriza detectar morosos (alta sensibilidad) a
                  costa de más falsos positivos: en crédito suele ser preferible revisar de más que aprobar a un cliente que no pagará.
                </p>
              </Tarjeta>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Tarjeta titulo="Importancia de variables" subtitulo={m.modelo_elegido}>
                <GraficaImportancia datos={m.importancia} />
              </Tarjeta>
              <Tarjeta titulo="Comparación de modelos" subtitulo="Mismo conjunto de prueba para ambos">
                <ComparacionModelos filas={m.comparacion} elegido={m.modelo_elegido} />
              </Tarjeta>
            </div>
          </div>
        )}
      </Estado>
    </>
  )
}

function ComparacionModelos({ filas, elegido }) {
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="tabular w-full text-sm">
        <thead>
          <tr className="border-y border-slate-100 bg-slate-50 text-xs text-slate-500">
            <th className="px-4 py-2.5 text-left font-medium">Métrica</th>
            {filas.map((f) => (
              <th key={f.modelo} className="px-4 py-2.5 text-right font-medium">
                {f.modelo} {f.modelo === elegido && <span className="ml-1 rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">elegido</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {METRICAS.map(([clave, titulo]) => {
            const mejor = Math.max(...filas.map((f) => f[clave]))
            return (
              <tr key={clave}>
                <td className="px-4 py-3 text-slate-600">{titulo}</td>
                {filas.map((f) => (
                  <td key={f.modelo} className={`px-4 py-3 text-right ${f[clave] === mejor ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                    {f[clave].toFixed(4)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
