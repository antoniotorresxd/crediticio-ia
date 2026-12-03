import { RIESGO, formatoNumero } from '../constantes'
import { NivelRiesgo } from './ui'
import { EscalaRiesgo } from './graficas'

const INTERPRETACION = {
  Bajo: 'Probabilidad por debajo del umbral de 0.30. El perfil es compatible con una aprobación.',
  Medio: 'Probabilidad entre 0.30 y 0.60. Se recomienda un análisis adicional antes de decidir.',
  Alto: 'Probabilidad superior a 0.60. Se recomienda rechazar o solicitar garantías adicionales.',
}

/** Resultado de una evaluación: probabilidad, escala de riesgo, interpretación y factores. */
export default function ResultadoRiesgo({ resultado }) {
  const { probabilidad, nivel, factores, modelo } = resultado
  const color = RIESGO[nivel].hex

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-gris">Probabilidad de incumplimiento</p>
          <p className="tabular mt-1 text-5xl leading-none font-semibold tracking-tight" style={{ color }}>
            {(probabilidad * 100).toFixed(1)}<span className="text-2xl"> %</span>
          </p>
        </div>
        <div className="text-right">
          <p className="mb-1.5 text-xs font-medium text-gris">Nivel de riesgo</p>
          <NivelRiesgo nivel={nivel} />
        </div>
      </div>

      <EscalaRiesgo probabilidad={probabilidad} color={color} />

      <p className="mt-4 rounded-md px-3 py-2.5 text-sm" style={{ background: RIESGO[nivel].fondo, color }}>
        {INTERPRETACION[nivel]}
      </p>

      <h3 className="mt-6 mb-2 text-sm font-semibold">Factores principales</h3>
      <table className="tabla">
        <thead>
          <tr>
            <th>Variable</th>
            <th className="text-right!">Valor</th>
            <th className="text-right!">Mediana</th>
            <th className="text-right!">Efecto</th>
          </tr>
        </thead>
        <tbody>
          {factores.map((f) => (
            <tr key={f.variable}>
              <td className="whitespace-normal!">{f.nombre}</td>
              <td className="text-right">{formatoNumero(f.valor, 2)}</td>
              <td className="text-right text-gris">{formatoNumero(f.mediana, 2)}</td>
              <td className="text-right font-medium" style={{ color: f.contribucion > 0 ? RIESGO.Alto.hex : RIESGO.Bajo.hex }}>
                {f.contribucion > 0 ? '+' : '−'}{Math.abs(f.contribucion * 100).toFixed(1)} pp
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-relaxed text-tenue">
        Efecto: cambio en la probabilidad (puntos porcentuales) si la variable tuviera el valor de la mediana del
        dataset.{modelo && ` Modelo: ${modelo}.`}
      </p>
    </div>
  )
}
