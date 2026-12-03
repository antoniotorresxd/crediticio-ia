import { Activity, AlertCircle, Database, Gauge } from 'lucide-react'
import { api } from '../api'
import { formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Encabezado, Estado, Kpi, Tarjeta } from '../components/ui'
import { GraficaBarras, GraficaTasa } from '../components/graficas'

/** Página principal: indicadores clave y gráficas más importantes del dataset. */
export default function Dashboard() {
  const { datos, cargando, error, recargar } = useDatos(() =>
    Promise.all([api.resumen(), api.estadisticas(), api.metricas()]),
  )

  return (
    <>
      <Encabezado titulo="Dashboard" descripcion="Panorama general del portafolio de clientes y del modelo de riesgo." />
      <Estado cargando={cargando} error={error} recargar={recargar}>
        {datos && <Contenido resumen={datos[0]} stats={datos[1]} metricas={datos[2]} />}
      </Estado>
    </>
  )
}

function Contenido({ resumen, stats, metricas }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi titulo="Registros" valor={formatoNumero(resumen.total_registros)} icono={Database}
          detalle={`${resumen.total_columnas} columnas · ${formatoNumero(resumen.total_nulos_originales)} nulos imputados`} />
        <Kpi titulo="Morosidad" valor={`${resumen.porcentaje_morosidad} %`} icono={AlertCircle} color="rose"
          detalle={`${formatoNumero(resumen.morosos)} clientes con atraso de 90+ días`} />
        <Kpi titulo="ROC-AUC del modelo" valor={metricas.roc_auc.toFixed(3)} icono={Gauge} color="emerald"
          detalle={metricas.modelo_elegido} />
        <Kpi titulo="Consultas realizadas" valor={formatoNumero(metricas.consultas_realizadas)} icono={Activity} color="amber"
          detalle="Evaluaciones individuales guardadas" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Tarjeta titulo="Morosidad por número de atrasos" subtitulo="Total de atrasos de 30-59, 60-89 y 90+ días">
          <GraficaTasa datos={stats.morosidad.por_atrasos} />
        </Tarjeta>
        <Tarjeta titulo="Morosidad por rango de edad" subtitulo="Porcentaje de clientes morosos en cada grupo">
          <GraficaTasa datos={stats.morosidad.por_edad} />
        </Tarjeta>
        <Tarjeta titulo="Distribución de edad" subtitulo="Número de clientes por intervalo de 5 años">
          <GraficaBarras datos={stats.histogramas.edad} x="rango" y="cantidad" />
        </Tarjeta>
        <Tarjeta titulo="Morosidad por ingreso mensual" subtitulo="Ingreso recortado al percentil 99">
          <GraficaTasa datos={stats.morosidad.por_ingreso} />
        </Tarjeta>
      </div>
    </div>
  )
}
