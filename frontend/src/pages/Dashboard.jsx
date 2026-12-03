import { api } from '../api'
import { formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Cifra, Cifras, Encabezado, Estado, Figura } from '../components/ui'
import { GraficaBarras, GraficaTasa } from '../components/graficas'

/** Sección 1: resumen del conjunto de datos, indicadores y gráficas principales. */
export default function Dashboard() {
  const { datos, cargando, error, recargar } = useDatos(() =>
    Promise.all([api.resumen(), api.estadisticas(), api.metricas()]),
  )

  return (
    <>
      <Encabezado numero={1} titulo="Panorama general"
        descripcion="Síntesis del conjunto de datos y del desempeño del modelo de clasificación empleado para estimar el riesgo de incumplimiento." />
      <Estado cargando={cargando} error={error} recargar={recargar}>
        {datos && <Contenido resumen={datos[0]} stats={datos[1]} metricas={datos[2]} />}
      </Estado>
    </>
  )
}

function Contenido({ resumen, stats, metricas }) {
  const tasa = resumen.porcentaje_morosidad
  return (
    <div className="space-y-8">
      {/* Resumen redactado a partir de los datos, como el abstract de un artículo */}
      <div className="max-w-4xl border-l-2 border-acento pl-5">
        <p className="rotulo mb-1.5">Resumen</p>
        <p className="font-serif text-[16px] leading-relaxed">
          Se analizaron <strong>{formatoNumero(resumen.total_registros)}</strong> registros de solicitantes de crédito
          descritos por {resumen.total_columnas - 1} variables predictoras. El <strong>{tasa} %</strong> presentó un atraso
          de 90 días o más en un horizonte de dos años, lo que constituye un problema de clasificación con clases
          desbalanceadas. Se compararon dos modelos y se eligió <em>{metricas.modelo_elegido}</em>, que alcanzó un
          área bajo la curva ROC de <strong>{metricas.roc_auc.toFixed(3)}</strong> en el conjunto de prueba.
        </p>
      </div>

      <Cifras>
        <Cifra titulo="Registros analizados" valor={formatoNumero(resumen.total_registros)}
          detalle={`${formatoNumero(resumen.total_nulos_originales)} valores faltantes imputados`} />
        <Cifra titulo="Tasa de morosidad" valor={`${tasa} %`}
          detalle={`${formatoNumero(resumen.morosos)} casos positivos`} />
        <Cifra titulo="ROC-AUC (prueba)" valor={metricas.roc_auc.toFixed(3)} detalle={metricas.modelo_elegido} />
        <Cifra titulo="Consultas registradas" valor={formatoNumero(metricas.consultas_realizadas)}
          detalle="Evaluaciones individuales" />
      </Cifras>

      <div className="grid gap-6 lg:grid-cols-2">
        <Figura numero={1} titulo="Tasa de morosidad según el número total de atrasos previos"
          nota={`Suma de atrasos de 30-59, 60-89 y 90+ días. La línea discontinua indica la tasa media del conjunto (${tasa} %).`}>
          <GraficaTasa datos={stats.morosidad.por_atrasos} promedio={tasa} ejeX="Número de atrasos" />
        </Figura>
        <Figura numero={2} titulo="Tasa de morosidad por grupo de edad"
          nota="La morosidad disminuye de forma sostenida con la edad del solicitante. Línea discontinua: tasa media.">
          <GraficaTasa datos={stats.morosidad.por_edad} promedio={tasa} ejeX="Edad (años)" />
        </Figura>
        <Figura numero={3} titulo="Distribución de la edad de los solicitantes"
          nota="Intervalos de cinco años.">
          <GraficaBarras datos={stats.histogramas.edad} x="rango" y="cantidad" ejeX="Edad (años)" />
        </Figura>
        <Figura numero={4} titulo="Tasa de morosidad por nivel de ingreso mensual"
          nota="Ingreso recortado al percentil 99; valores faltantes imputados con la mediana. Línea discontinua: tasa media.">
          <GraficaTasa datos={stats.morosidad.por_ingreso} promedio={tasa} ejeX="Ingreso mensual" />
        </Figura>
      </div>
    </div>
  )
}
