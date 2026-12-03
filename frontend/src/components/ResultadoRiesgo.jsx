import { RIESGO, formatoNumero } from '../constantes'
import { NivelRiesgo } from './ui'
import { EscalaRiesgo } from './graficas'

const INTERPRETACION = {
  Bajo: 'La probabilidad estimada está por debajo del umbral de 0.30. El perfil es compatible con una aprobación.',
  Medio: 'La probabilidad estimada se encuentra entre 0.30 y 0.60. Se sugiere un análisis adicional antes de decidir.',
  Alto: 'La probabilidad estimada supera el umbral de 0.60. Se sugiere rechazar o solicitar garantías adicionales.',
}

/** Resultado de una evaluación: probabilidad, escala de riesgo, interpretación y factores. */
export default function ResultadoRiesgo({ resultado }) {
  const { probabilidad, nivel, factores, modelo } = resultado
  const color = RIESGO[nivel].hex

  return (
    <div>
      <div className="flex items-end justify-between gap-4 border-b border-regla pb-4">
        <div>
          <p className="rotulo">Probabilidad estimada</p>
          <p className="tabular mt-1 font-serif text-5xl leading-none font-semibold" style={{ color }}>
            {(probabilidad * 100).toFixed(1)}<span className="text-2xl"> %</span>
          </p>
        </div>
        <div className="text-right">
          <p className="rotulo">Nivel de riesgo</p>
          <div className="mt-1.5"><NivelRiesgo nivel={nivel} /></div>
        </div>
      </div>

      <EscalaRiesgo probabilidad={probabilidad} color={color} />

      <p className="mt-4 font-serif text-[15px] leading-relaxed">{INTERPRETACION[nivel]}</p>

      <div className="mt-6">
        <p className="font-serif text-[15px]"><span className="font-semibold">Tabla.</span> <span className="italic">Variables con mayor influencia en la estimación</span></p>
        <table className="tabla mt-2">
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
          Efecto: cambio en la probabilidad (puntos porcentuales) respecto a sustituir la variable por la mediana
          del conjunto de datos.{modelo && ` Modelo: ${modelo}.`}
        </p>
      </div>
    </div>
  )
}
