import { Activity, AlertTriangle, Database, Target } from 'lucide-react'
import { api } from '../api'
import { formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Encabezado, Estado, Indicador, Panel } from '../components/ui'
import { GraficaBarras, GraficaTasa } from '../components/graficas'

/** Página de resumen: indicadores clave y gráficas principales del dataset. */
export default function Dashboard() {
  const { datos, cargando, error, recargar } = useDatos(() =>
    Promise.all([api.resumen(), api.estadisticas(), api.metricas()]),
  )

  return (
    <>
      <Encabezado titulo="Resumen" descripcion="Indicadores generales del portafolio de clientes y del modelo de clasificación." />
      <Estado cargando={cargando} error={error} recargar={recargar}>
        {datos && <Contenido resumen={datos[0]} stats={datos[1]} metricas={datos[2]} />}
      </Estado>
    </>
  )
}

function Contenido({ resumen, stats, metricas }) {
  const tasa = resumen.porcentaje_morosidad
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador titulo="Registros analizados" valor={formatoNumero(resumen.total_registros)} icono={Database}
          detalle={`${resumen.total_columnas} variables · ${formatoNumero(resumen.total_nulos_originales)} nulos imputados`} />
        <Indicador titulo="Tasa de morosidad" valor={`${tasa} %`} icono={AlertTriangle}
          detalle={`${formatoNumero(resumen.morosos)} clientes con atraso de 90+ días`} />
        <Indicador titulo="ROC-AUC del modelo" valor={metricas.roc_auc.toFixed(3)} icono={Target}
          detalle={`${metricas.modelo_elegido} · conjunto de prueba`} />
        <Indicador titulo="Consultas realizadas" valor={formatoNumero(metricas.consultas_realizadas)} icono={Activity}
          detalle="Evaluaciones individuales guardadas" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel titulo="Morosidad por número de atrasos" subtitulo="Suma de atrasos de 30-59, 60-89 y 90+ días"
          nota={`La línea punteada indica la tasa media (${tasa} %).`}>
          <GraficaTasa datos={stats.morosidad.por_atrasos} promedio={tasa} ejeX="Número de atrasos" />
        </Panel>
        <Panel titulo="Morosidad por grupo de edad" subtitulo="Porcentaje de clientes morosos en cada grupo"
          nota="La morosidad disminuye conforme aumenta la edad.">
          <GraficaTasa datos={stats.morosidad.por_edad} promedio={tasa} ejeX="Edad (años)" />
        </Panel>
        <Panel titulo="Distribución de edad" subtitulo="Número de clientes por intervalo de 5 años">
          <GraficaBarras datos={stats.histogramas.edad} x="rango" y="cantidad" ejeX="Edad (años)" />
        </Panel>
        <Panel titulo="Morosidad por ingreso mensual" subtitulo="Ingreso recortado al percentil 99"
          nota="Los ingresos faltantes se imputaron con la mediana.">
          <GraficaTasa datos={stats.morosidad.por_ingreso} promedio={tasa} ejeX="Ingreso mensual" />
        </Panel>
      </div>
    </div>
  )
}
