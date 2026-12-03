/**
 * graficas.jsx
 * Gráficas del panel: cuadrícula discreta, ejes ligeros y un solo azul
 * institucional como color principal. Incluye barras, tasa de morosidad,
 * curva ROC, importancia de variables, mapa de correlación, matriz de
 * confusión y la escala de probabilidad del resultado.
 */
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { UMBRALES, formatoNumero } from '../constantes'

const TEXTO = '#1f2933'
const ACENTO = '#185fa5'
const SECUNDARIO = '#8492a6'
const EJE = { fontSize: 11, fill: '#52606d', fontFamily: 'IBM Plex Sans' }
const LINEA_EJE = { stroke: '#c5ccd5', strokeWidth: 1 }
const CUADRICULA = { stroke: '#eef1f4' }
const TOOLTIP = {
  contentStyle: { borderRadius: 6, border: '1px solid #e1e5ea', fontSize: 12, fontFamily: 'IBM Plex Sans', boxShadow: 'none' },
  labelStyle: { fontWeight: 600, marginBottom: 2 },
}
const etiquetaEje = (value, extra = {}) => ({ value, fontSize: 11, fill: '#52606d', fontFamily: 'IBM Plex Sans', ...extra })

/** Histograma / barras simples (conteos). */
export function GraficaBarras({ datos, x, y, altura = 260, nombre = 'Clientes', ejeX, ejeY = 'Frecuencia' }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={datos} margin={{ top: 5, right: 10, left: 10, bottom: ejeX ? 18 : 0 }} barCategoryGap={1}>
        <CartesianGrid vertical={false} {...CUADRICULA} />
        <XAxis dataKey={x} tick={EJE} axisLine={LINEA_EJE} tickLine={LINEA_EJE} interval="preserveStartEnd"
          label={ejeX && etiquetaEje(ejeX, { position: 'insideBottom', offset: -12 })} />
        <YAxis tick={EJE} axisLine={LINEA_EJE} tickLine={LINEA_EJE} tickFormatter={(v) => formatoNumero(v)}
          label={etiquetaEje(ejeY, { angle: -90, position: 'insideLeft', offset: -2, style: { textAnchor: 'middle' } })} />
        <Tooltip {...TOOLTIP} formatter={(v) => [formatoNumero(v), nombre]} cursor={{ fill: '#f4f6f8' }} />
        <Bar dataKey={y} fill={ACENTO} radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Tasa de morosidad (%) por grupo, con la tasa global como línea de referencia. */
export function GraficaTasa({ datos, altura = 260, promedio, ejeX }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={datos} margin={{ top: 10, right: 10, left: 10, bottom: ejeX ? 18 : 0 }} barCategoryGap="25%">
        <CartesianGrid vertical={false} {...CUADRICULA} />
        <XAxis dataKey="grupo" tick={EJE} axisLine={LINEA_EJE} tickLine={LINEA_EJE}
          label={ejeX && etiquetaEje(ejeX, { position: 'insideBottom', offset: -12 })} />
        <YAxis tick={EJE} axisLine={LINEA_EJE} tickLine={LINEA_EJE} unit=" %"
          label={etiquetaEje('Morosidad', { angle: -90, position: 'insideLeft', offset: -2, style: { textAnchor: 'middle' } })} />
        <Tooltip
          {...TOOLTIP}
          cursor={{ fill: '#f4f6f8' }}
          formatter={(v, _n, item) => [`${v} % (n = ${formatoNumero(item.payload.clientes)})`, 'Morosidad']}
        />
        {promedio != null && (
          <ReferenceLine y={promedio} stroke={SECUNDARIO} strokeDasharray="4 3" />
        )}
        <Bar dataKey="tasa" fill={ACENTO} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Curvas ROC de los modelos más la diagonal de un clasificador aleatorio. */
export function CurvaRoc({ curvas, elegido, altura = 330 }) {
  const nombres = Object.keys(curvas)
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <LineChart margin={{ top: 5, right: 15, left: 10, bottom: 18 }}>
        <CartesianGrid {...CUADRICULA} />
        <XAxis type="number" dataKey="fpr" domain={[0, 1]} tick={EJE} tickCount={6} axisLine={LINEA_EJE} tickLine={LINEA_EJE}
          label={etiquetaEje('Tasa de falsos positivos (1 − especificidad)', { position: 'insideBottom', offset: -12 })} />
        <YAxis type="number" dataKey="tpr" domain={[0, 1]} tick={EJE} tickCount={6} axisLine={LINEA_EJE} tickLine={LINEA_EJE}
          label={etiquetaEje('Sensibilidad', { angle: -90, position: 'insideLeft', offset: 0, style: { textAnchor: 'middle' } })} />
        <Tooltip {...TOOLTIP} formatter={(v) => v.toFixed(3)} labelFormatter={(v) => `FPR = ${Number(v).toFixed(3)}`} />
        <Legend verticalAlign="top" align="right" height={28} iconType="plainline"
          wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Sans', color: TEXTO }} />
        <Line data={[{ fpr: 0, tpr: 0 }, { fpr: 1, tpr: 1 }]} dataKey="tpr" name="Azar"
          stroke="#c5ccd5" strokeDasharray="4 4" strokeWidth={1} dot={false} isAnimationActive={false} />
        {nombres.map((nombre) => (
          <Line key={nombre} data={curvas[nombre]} dataKey="tpr" name={nombre}
            stroke={nombre === elegido ? ACENTO : SECUNDARIO} strokeDasharray={nombre === elegido ? undefined : '6 3'}
            strokeWidth={nombre === elegido ? 2 : 1.5} dot={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

/** Importancia de variables en barras horizontales ordenadas. */
export function GraficaImportancia({ datos, altura = 340 }) {
  const filas = datos.map((d) => ({ ...d, porcentaje: +(d.importancia * 100).toFixed(1) }))
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={filas} layout="vertical" margin={{ top: 0, right: 56, left: 10, bottom: 18 }} barCategoryGap="22%">
        <CartesianGrid horizontal={false} {...CUADRICULA} />
        <XAxis type="number" tick={EJE} axisLine={LINEA_EJE} tickLine={LINEA_EJE} unit=" %"
          label={etiquetaEje('Importancia relativa', { position: 'insideBottom', offset: -12 })} />
        <YAxis type="category" dataKey="nombre" tick={EJE} axisLine={LINEA_EJE} tickLine={false} width={180} />
        <Tooltip {...TOOLTIP} cursor={{ fill: '#f4f6f8' }} formatter={(v) => [`${v} %`, 'Importancia']} />
        <Bar dataKey="porcentaje" fill={ACENTO} radius={[0, 3, 3, 0]}
          label={{ position: 'right', fontSize: 10, fill: '#52606d', formatter: (v) => `${v} %` }} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Color divergente (azul negativo, rojo positivo) con intensidad según |r|. */
function colorCorrelacion(v) {
  const a = Math.min(1, Math.abs(v)) * 0.9
  return v >= 0 ? `rgba(180, 35, 24, ${a})` : `rgba(24, 95, 165, ${a})`
}

export function MapaCorrelacion({ correlacion, etiquetas }) {
  const { variables, valores } = correlacion
  const nombre = (v) => etiquetas[v] || v
  return (
    <div className="overflow-x-auto">
      <table className="tabular mx-auto border-collapse text-[11px]">
        <thead>
          <tr>
            <th />
            {variables.map((v) => (
              <th key={v} className="h-28 w-11 align-bottom font-normal text-gris">
                <div className="mx-auto w-4 rotate-180 pb-1 whitespace-nowrap [writing-mode:vertical-rl]">{nombre(v)}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {valores.map((fila, i) => (
            <tr key={variables[i]}>
              <th className="pr-2 text-right font-normal whitespace-nowrap text-gris">{nombre(variables[i])}</th>
              {fila.map((v, j) => (
                <td key={j} title={`${nombre(variables[i])} × ${nombre(variables[j])}: r = ${v}`}
                  className="h-9 w-11 border border-superficie text-center"
                  style={{ background: j > i ? 'transparent' : colorCorrelacion(v), color: Math.abs(v) > 0.45 ? 'white' : '#1f2933' }}>
                  {j > i ? '' : v.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-gris">
        <span>r = −1</span>
        <div className="h-2 w-40" style={{ background: 'linear-gradient(90deg, #185fa5, #ffffff, #b42318)' }} />
        <span>+1</span>
      </div>
    </div>
  )
}

/** Matriz de confusión como tabla 2×2 con totales y porcentajes. */
export function MatrizConfusion({ matriz }) {
  const { verdaderos_negativos: vn, falsos_positivos: fp, falsos_negativos: fn, verdaderos_positivos: vp } = matriz
  const total = vn + fp + fn + vp
  const pct = (n) => `${((100 * n) / total).toFixed(1)} %`
  const Celda = ({ n, acierto, rotulo }) => (
    <td className={`border border-borde px-4 py-3 text-center ${acierto ? 'bg-acento-claro' : ''}`}>
      <p className="tabular text-xl font-semibold">{formatoNumero(n)}</p>
      <p className="text-[11px] text-gris">{rotulo} · {pct(n)}</p>
    </td>
  )
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr>
          <th colSpan={2} />
          <th colSpan={2} className="border-b border-borde pb-1.5 text-center text-xs font-medium text-gris">Clase predicha</th>
          <th />
        </tr>
        <tr className="text-[12px] text-gris">
          <th colSpan={2} />
          <th className="py-1.5 font-normal">No moroso</th>
          <th className="py-1.5 font-normal">Moroso</th>
          <th className="py-1.5 font-normal">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th rowSpan={2} className="w-6 border-r border-borde pr-2 text-xs font-medium text-gris">
            <span className="[writing-mode:vertical-rl] rotate-180">Clase real</span>
          </th>
          <th className="px-2 text-right text-[12px] font-normal text-gris">No moroso</th>
          <Celda n={vn} acierto rotulo="VN" />
          <Celda n={fp} rotulo="FP" />
          <td className="tabular px-3 text-center text-gris">{formatoNumero(vn + fp)}</td>
        </tr>
        <tr>
          <th className="px-2 text-right text-[12px] font-normal text-gris">Moroso</th>
          <Celda n={fn} rotulo="FN" />
          <Celda n={vp} acierto rotulo="VP" />
          <td className="tabular px-3 text-center text-gris">{formatoNumero(fn + vp)}</td>
        </tr>
        <tr className="text-gris">
          <td colSpan={2} className="px-2 pt-2 text-right text-[12px]">Total</td>
          <td className="tabular pt-2 text-center">{formatoNumero(vn + fn)}</td>
          <td className="tabular pt-2 text-center">{formatoNumero(fp + vp)}</td>
          <td className="tabular pt-2 text-center font-medium text-texto">{formatoNumero(total)}</td>
        </tr>
      </tbody>
    </table>
  )
}

/**
 * Escala horizontal de probabilidad (0 a 100 %) dividida en las tres zonas de
 * riesgo, con un marcador en la probabilidad estimada del cliente.
 */
export function EscalaRiesgo({ probabilidad, color }) {
  const zonas = [
    { desde: 0, hasta: UMBRALES.medio, nombre: 'Bajo', fondo: '#eef3ef' },
    { desde: UMBRALES.medio, hasta: UMBRALES.alto, nombre: 'Medio', fondo: '#f6f0e4' },
    { desde: UMBRALES.alto, hasta: 1, nombre: 'Alto', fondo: '#f5e9ea' },
  ]
  const pos = `${Math.min(100, Math.max(0, probabilidad * 100))}%`
  return (
    <div className="mt-4 pt-7 pb-1">
      <div className="relative">
        <div className="flex h-7 overflow-hidden rounded border border-borde">
          {zonas.map((z) => (
            <div key={z.nombre} className="flex items-center justify-center border-r border-borde text-[11px] text-gris last:border-r-0"
              style={{ width: `${(z.hasta - z.desde) * 100}%`, background: z.fondo }}>
              {z.nombre}
            </div>
          ))}
        </div>
        {/* Marcador */}
        <div className="absolute -top-7 flex -translate-x-1/2 flex-col items-center" style={{ left: pos }}>
          {/* Cerca de los extremos la etiqueta se desplaza hacia dentro para no salirse */}
          <span className={`tabular text-xs font-semibold whitespace-nowrap ${
            probabilidad > 0.9 ? '-translate-x-1/2' : probabilidad < 0.1 ? 'translate-x-1/2' : ''}`} style={{ color }}>
            {(probabilidad * 100).toFixed(1)} %
          </span>
          <span className="h-0 w-0 border-x-[5px] border-t-[6px] border-x-transparent" style={{ borderTopColor: color }} />
          <span className="h-9 w-[2px]" style={{ background: color }} />
        </div>
      </div>
      <div className="tabular relative mt-1 h-4 text-[10px] text-tenue">
        {[0, UMBRALES.medio, UMBRALES.alto, 1].map((u) => (
          // Los extremos se alinean al borde para no salirse de la escala
          <span key={u} className={`absolute ${u === 0 ? '' : u === 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${u * 100}%` }}>{u.toFixed(1)}</span>
        ))}
      </div>
    </div>
  )
}
