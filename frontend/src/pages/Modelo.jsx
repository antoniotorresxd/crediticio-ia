import { CheckCircle2 } from 'lucide-react'
import { api } from '../api'
import { formatoNumero, formatoPorcentaje } from '../constantes'
import { useDatos } from '../hooks'
import { Encabezado, Estado, Indicador, Panel } from '../components/ui'
import { CurvaRoc, GraficaImportancia, MatrizConfusion } from '../components/graficas'

const METRICAS = [
  ['accuracy', 'Exactitud', 'Proporción total de predicciones correctas'],
  ['precision', 'Precisión', 'De los marcados como morosos, cuántos lo son'],
  ['recall', 'Sensibilidad', 'De los morosos reales, cuántos se detectan'],
  ['f1', 'F1', 'Media armónica de precisión y sensibilidad'],
  ['roc_auc', 'ROC-AUC', 'Capacidad de ordenar clientes por riesgo'],
]

/** Página del modelo: métricas, curva ROC, matriz de confusión, importancia y comparación. */
export default function Modelo() {
  const { datos: m, cargando, error, recargar } = useDatos(() => api.metricas())

  return (
    <>
      <Encabezado titulo="Modelo"
        descripcion="Regresión Logística frente a Random Forest, evaluados sobre el 20 % de los datos reservado como conjunto de prueba." />
      <Estado cargando={cargando} error={error} recargar={recargar}>
        {m && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 rounded-lg border border-acento/20 bg-acento-claro px-5 py-3 text-sm text-marino">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4" /> Modelo elegido: {m.modelo_elegido}
              </span>
              <span>Criterio: mayor {m.criterio}</span>
              <span>Entrenamiento: {formatoNumero(m.registros_entrenamiento)} · Prueba: {formatoNumero(m.registros_prueba)}</span>
              <span>División estratificada · class_weight="balanced"</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {METRICAS.map(([clave, titulo, ayuda]) => (
                <Indicador key={clave} titulo={titulo} detalle={ayuda}
                  valor={clave === 'roc_auc' ? m[clave].toFixed(3) : formatoPorcentaje(m[clave])} />
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Panel titulo="Curva ROC" subtitulo="Ambos modelos frente a un clasificador aleatorio"
                nota={`AUC: ${m.comparacion.map((c) => `${c.modelo} ${c.roc_auc.toFixed(3)}`).join(' · ')}`}>
                <CurvaRoc curvas={m.curvas_roc} elegido={m.modelo_elegido} />
              </Panel>
              <Panel titulo="Matriz de confusión" subtitulo={`${m.modelo_elegido} · umbral ${m.umbral_clasificacion}`}
                nota="Al ponderar las clases, el modelo prioriza detectar morosos (sensibilidad) a costa de más falsos positivos. En crédito, aprobar a quien no pagará suele costar más que revisar de más.">
                <MatrizConfusion matriz={m.matriz_confusion} />
              </Panel>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Panel titulo="Importancia de variables" subtitulo={`${m.modelo_elegido} · reducción media de impureza`}>
                <GraficaImportancia datos={m.importancia} />
              </Panel>
              <Panel titulo="Comparación de modelos" subtitulo="Mismo conjunto de prueba para ambos" sinRelleno
                nota="En negritas, el mejor valor de cada métrica.">
                <ComparacionModelos filas={m.comparacion} elegido={m.modelo_elegido} />
              </Panel>
            </div>
          </div>
        )}
      </Estado>
    </>
  )
}

function ComparacionModelos({ filas, elegido }) {
  return (
    <div className="overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            <th className="pl-5!">Métrica</th>
            {filas.map((f) => (
              <th key={f.modelo} className="text-right! last:pr-5!">
                {f.modelo}
                {f.modelo === elegido && <span className="ml-1.5 rounded bg-acento-claro px-1.5 py-0.5 text-[11px] text-marino">elegido</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRICAS.map(([clave, titulo]) => {
            const mejor = Math.max(...filas.map((f) => f[clave]))
            return (
              <tr key={clave} className="last:[&>td]:border-b-0">
                <td className="py-3! pl-5! text-gris">{titulo}</td>
                {filas.map((f) => (
                  <td key={f.modelo} className={`py-3! text-right last:pr-5! ${f[clave] === mejor ? 'font-semibold' : 'text-gris'}`}>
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
