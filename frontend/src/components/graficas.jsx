/**
 * graficas.jsx
 * Gráficas reutilizables construidas con Recharts y SVG:
 * barras, tasa de morosidad, curva ROC, mapa de correlación, matriz de
 * confusión, importancia de variables y medidor de probabilidad.
 */
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { formatoNumero } from '../constantes'

const EJE = { fontSize: 12, fill: '#64748b' }
const TOOLTIP = { contentStyle: { borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 } }

/** Histograma / barras simples (conteos). */
export function GraficaBarras({ datos, x, y, color = '#6366f1', altura = 260, nombre = 'Clientes' }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={datos} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey={x} tick={EJE} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={EJE} tickLine={false} axisLine={false} tickFormatter={(v) => formatoNumero(v)} />
        <Tooltip {...TOOLTIP} formatter={(v) => [formatoNumero(v), nombre]} cursor={{ fill: '#f8fafc' }} />
        <Bar dataKey={y} fill={color} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Tasa de morosidad (%) por grupo; el color se intensifica con la tasa. */
export function GraficaTasa({ datos, altura = 260 }) {
  const maximo = Math.max(...datos.map((d) => d.tasa))
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={datos} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#f1f5f9" />
        <XAxis dataKey="grupo" tick={EJE} tickLine={false} axisLine={false} />
        <YAxis tick={EJE} tickLine={false} axisLine={false} unit="%" />
        <Tooltip
          {...TOOLTIP}
          cursor={{ fill: '#f8fafc' }}
          formatter={(v, _n, item) => [`${v} % (${formatoNumero(item.payload.clientes)} clientes)`, 'Morosidad']}
        />
        <Bar dataKey="tasa" radius={[6, 6, 0, 0]}>
          {datos.map((d) => (
            <Cell key={d.grupo} fill="#f43f5e" fillOpacity={0.35 + 0.65 * (d.tasa / maximo)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Curvas ROC de varios modelos más la diagonal de un clasificador aleatorio. */
export function CurvaRoc({ curvas, altura = 320 }) {
  const colores = ['#94a3b8', '#6366f1']
  const nombres = Object.keys(curvas)
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <LineChart margin={{ top: 5, right: 10, left: -10, bottom: 10 }}>
        <CartesianGrid stroke="#f1f5f9" />
        <XAxis type="number" dataKey="fpr" domain={[0, 1]} tick={EJE} tickCount={6}
          label={{ value: 'Tasa de falsos positivos', position: 'insideBottom', offset: -5, ...EJE }} />
        <YAxis type="number" dataKey="tpr" domain={[0, 1]} tick={EJE} tickCount={6} />
        <Tooltip {...TOOLTIP} formatter={(v) => v.toFixed(3)} labelFormatter={(v) => `FPR ${Number(v).toFixed(3)}`} />
        <Legend verticalAlign="top" height={30} iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
        <Line data={[{ fpr: 0, tpr: 0 }, { fpr: 1, tpr: 1 }]} dataKey="tpr" name="Aleatorio"
          stroke="#cbd5e1" strokeDasharray="5 5" dot={false} isAnimationActive={false} />
        {nombres.map((nombre, i) => (
          <Line key={nombre} data={curvas[nombre]} dataKey="tpr" name={nombre}
            stroke={colores[i % colores.length]} strokeWidth={2.5} dot={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

/** Importancia de variables en barras horizontales. */
export function GraficaImportancia({ datos, altura = 340 }) {
  const filas = datos.map((d) => ({ ...d, porcentaje: +(d.importancia * 100).toFixed(1) }))
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart data={filas} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="#f1f5f9" />
        <XAxis type="number" tick={EJE} tickLine={false} axisLine={false} unit="%" />
        <YAxis type="category" dataKey="nombre" tick={EJE} tickLine={false} axisLine={false} width={170} />
        <Tooltip {...TOOLTIP} cursor={{ fill: '#f8fafc' }} formatter={(v) => [`${v} %`, 'Importancia']} />
        <Bar dataKey="porcentaje" fill="#6366f1" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

/** Color de una celda según la correlación: azul negativo, rojo positivo. */
function colorCorrelacion(v) {
  const intensidad = Math.min(1, Math.abs(v))
  return v >= 0 ? `rgba(244, 63, 94, ${intensidad})` : `rgba(99, 102, 241, ${intensidad})`
}

export function MapaCorrelacion({ correlacion, etiquetas }) {
  const { variables, valores } = correlacion
  const nombre = (v) => etiquetas[v] || v
  return (
    <div className="overflow-x-auto">
      <table className="tabular mx-auto border-separate border-spacing-0.5 text-[11px]">
        <thead>
          <tr>
            <th />
            {variables.map((v) => (
              <th key={v} className="h-28 w-11 align-bottom font-medium text-slate-500">
                <div className="mx-auto w-4 rotate-180 whitespace-nowrap [writing-mode:vertical-rl]">{nombre(v)}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {valores.map((fila, i) => (
            <tr key={variables[i]}>
              <th className="whitespace-nowrap pr-2 text-right font-medium text-slate-500">{nombre(variables[i])}</th>
              {fila.map((v, j) => (
                <td key={j} title={`${nombre(variables[i])} × ${nombre(variables[j])}: ${v}`}
                  className="h-9 w-11 rounded text-center"
                  style={{ background: colorCorrelacion(v), color: Math.abs(v) > 0.5 ? 'white' : '#334155' }}>
                  {v.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
        <span>−1</span>
        <div className="h-2 w-40 rounded-full" style={{ background: 'linear-gradient(90deg, #6366f1, #fff, #f43f5e)' }} />
        <span>+1</span>
      </div>
    </div>
  )
}

export function MatrizConfusion({ matriz }) {
  const { verdaderos_negativos: vn, falsos_positivos: fp, falsos_negativos: fn, verdaderos_positivos: vp } = matriz
  const total = vn + fp + fn + vp
  const Celda = ({ valor, titulo, correcto }) => (
    <div className={`rounded-xl p-4 text-center ${correcto ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
      <p className="tabular text-2xl font-semibold">{formatoNumero(valor)}</p>
      <p className={`text-xs ${correcto ? 'text-indigo-100' : 'text-slate-500'}`}>{titulo}<br />{((100 * valor) / total).toFixed(1)} % del total</p>
    </div>
  )
  return (
    <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-2 text-sm">
      <div />
      <p className="text-center text-xs font-medium text-slate-500">Predicho: No moroso</p>
      <p className="text-center text-xs font-medium text-slate-500">Predicho: Moroso</p>
      <p className="pr-2 text-right text-xs font-medium text-slate-500">Real:<br />No moroso</p>
      <Celda valor={vn} titulo="Verdaderos negativos" correcto />
      <Celda valor={fp} titulo="Falsos positivos" />
      <p className="pr-2 text-right text-xs font-medium text-slate-500">Real:<br />Moroso</p>
      <Celda valor={fn} titulo="Falsos negativos" />
      <Celda valor={vp} titulo="Verdaderos positivos" correcto />
    </div>
  )
}

/**
 * Medidor semicircular de probabilidad. Las tres zonas de color corresponden a
 * los umbrales de riesgo (Bajo < 0.3, Medio < 0.6, Alto ≥ 0.6).
 */
export function Medidor({ probabilidad, color }) {
  const cx = 120, cy = 120, r = 95
  // Convierte una fracción 0..1 en un punto sobre el semicírculo (de izquierda a derecha)
  const punto = (f, radio = r) => {
    const angulo = Math.PI * (1 - f)
    return [cx + radio * Math.cos(angulo), cy - radio * Math.sin(angulo)]
  }
  const arco = (desde, hasta) => {
    const [x1, y1] = punto(desde)
    const [x2, y2] = punto(hasta)
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`
  }
  const [ax, ay] = punto(probabilidad, r - 22)

  return (
    <svg viewBox="0 0 240 140" className="mx-auto w-full max-w-xs">
      <path d={arco(0, 0.3)} stroke="#10b981" strokeOpacity="0.25" strokeWidth="18" fill="none" />
      <path d={arco(0.3, 0.6)} stroke="#f59e0b" strokeOpacity="0.25" strokeWidth="18" fill="none" />
      <path d={arco(0.6, 1)} stroke="#f43f5e" strokeOpacity="0.25" strokeWidth="18" fill="none" />
      {probabilidad > 0.001 && (
        <path d={arco(0, probabilidad)} stroke={color} strokeWidth="18" fill="none" strokeLinecap="butt" />
      )}
      <line x1={cx} y1={cy} x2={ax} y2={ay} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="7" fill="#0f172a" />
      <text x="22" y="138" fontSize="10" fill="#94a3b8" textAnchor="middle">0 %</text>
      <text x="218" y="138" fontSize="10" fill="#94a3b8" textAnchor="middle">100 %</text>
    </svg>
  )
}
