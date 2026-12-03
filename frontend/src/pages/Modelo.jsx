import { api } from '../api'
import { formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Apartado, Encabezado, Estado, Figura } from '../components/ui'
import { CurvaRoc, GraficaImportancia, MatrizConfusion } from '../components/graficas'

const METRICAS = [
  ['accuracy', 'Exactitud', '(VP + VN) / N'],
  ['precision', 'Precisión', 'VP / (VP + FP)'],
  ['recall', 'Sensibilidad', 'VP / (VP + FN)'],
  ['f1', 'F1', 'Media armónica de precisión y sensibilidad'],
  ['roc_auc', 'ROC-AUC', 'Área bajo la curva ROC'],
]

/** Sección 3: metodología, métricas, curva ROC, matriz de confusión e importancia. */
export default function Modelo() {
  const { datos: m, cargando, error, recargar } = useDatos(() => api.metricas())

  return (
    <>
      <Encabezado numero={3} titulo="Modelo predictivo"
        descripcion="Comparación entre Regresión Logística y Random Forest para clasificar a los solicitantes según su probabilidad de incumplimiento." />
      <Estado cargando={cargando} error={error} recargar={recargar}>
        {m && (
          <div className="space-y-12">
            <Apartado numero="3.1" titulo="Metodología">
              <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
                <p className="font-serif text-[16px] leading-relaxed">
                  Los datos depurados se dividieron de forma estratificada en un conjunto de entrenamiento
                  ({formatoNumero(m.registros_entrenamiento)} registros, 80 %) y uno de prueba
                  ({formatoNumero(m.registros_prueba)} registros, 20 %), conservando la proporción de morosos en ambos.
                  Los dos modelos se entrenaron con <code className="font-sans text-sm">class_weight="balanced"</code> para
                  compensar el desbalance de clases. Se eligió el modelo con mayor área bajo la curva ROC, criterio que
                  evalúa la capacidad de ordenar a los clientes por riesgo con independencia del umbral de decisión.
                </p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 self-start border-y border-tinta py-3 text-sm">
                  <dt className="text-gris">Modelo elegido</dt><dd className="font-medium">{m.modelo_elegido}</dd>
                  <dt className="text-gris">Criterio</dt><dd>Mayor {m.criterio}</dd>
                  <dt className="text-gris">Umbral de decisión</dt><dd className="tabular">{m.umbral_clasificacion}</dd>
                  <dt className="text-gris">Fecha de entrenamiento</dt>
                  <dd className="tabular">{new Date(m.fecha_entrenamiento).toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'short' })}</dd>
                </dl>
              </div>
            </Apartado>

            <Apartado numero="3.2" titulo="Resultados">
              <p className="mb-2 font-serif text-[15px]">
                <span className="font-semibold">Tabla 3.</span> <span className="italic">Desempeño de los modelos en el conjunto de prueba</span>
              </p>
              <ComparacionModelos filas={m.comparacion} elegido={m.modelo_elegido} />

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <Figura numero={7} titulo="Curva ROC de ambos modelos"
                  nota={`AUC: ${m.comparacion.map((c) => `${c.modelo} = ${c.roc_auc.toFixed(3)}`).join('; ')}. La diagonal representa un clasificador aleatorio (AUC = 0.5).`}>
                  <CurvaRoc curvas={m.curvas_roc} elegido={m.modelo_elegido} />
                </Figura>
                <Figura numero={8} titulo={`Matriz de confusión — ${m.modelo_elegido}`}
                  nota="Al ponderar las clases, el modelo privilegia la detección de morosos (sensibilidad) a costa de un mayor número de falsos positivos; en riesgo crediticio, un falso negativo suele ser más costoso que uno positivo.">
                  <MatrizConfusion matriz={m.matriz_confusion} />
                </Figura>
              </div>
            </Apartado>

            <Apartado numero="3.3" titulo="Importancia de las variables">
              <Figura numero={9} titulo={`Importancia relativa de las variables — ${m.modelo_elegido}`}
                nota="Reducción media de la impureza de Gini, normalizada para sumar 100 %.">
                <GraficaImportancia datos={m.importancia} />
              </Figura>
            </Apartado>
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
            <th>Métrica</th>
            <th>Definición</th>
            {filas.map((f) => <th key={f.modelo} className="text-right!">{f.modelo}{f.modelo === elegido && ' *'}</th>)}
          </tr>
        </thead>
        <tbody>
          {METRICAS.map(([clave, titulo, definicion]) => {
            const mejor = Math.max(...filas.map((f) => f[clave]))
            return (
              <tr key={clave}>
                <td className="font-medium">{titulo}</td>
                <td className="text-gris">{definicion}</td>
                {filas.map((f) => (
                  <td key={f.modelo} className={`text-right ${f[clave] === mejor ? 'font-semibold' : 'text-gris'}`}>
                    {f[clave].toFixed(4)}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-tenue">* Modelo elegido. En negritas, el mejor valor de cada métrica. VP, VN, FP y FN: verdaderos/falsos positivos y negativos.</p>
    </div>
  )
}
