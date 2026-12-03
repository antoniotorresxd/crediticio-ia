import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { RIESGO, formatoNumero } from '../constantes'
import { BadgeRiesgo } from './ui'
import { Medidor } from './graficas'

const MENSAJES = {
  Bajo: 'Perfil con baja probabilidad de incumplimiento. Candidato a aprobación.',
  Medio: 'Perfil con riesgo moderado. Se recomienda revisión adicional o condiciones especiales.',
  Alto: 'Perfil con alta probabilidad de incumplimiento. Se recomienda rechazar o solicitar garantías.',
}

/** Muestra el resultado de una evaluación: medidor, nivel de riesgo y factores principales. */
export default function ResultadoRiesgo({ resultado }) {
  const { probabilidad, nivel, factores, modelo } = resultado
  const color = RIESGO[nivel].hex

  return (
    <div>
      <Medidor probabilidad={probabilidad} color={color} />
      <div className="-mt-2 text-center">
        <p className="tabular text-4xl font-semibold tracking-tight" style={{ color }}>
          {(probabilidad * 100).toFixed(1)} %
        </p>
        <p className="mt-1 text-sm text-slate-500">Probabilidad de atraso de 90+ días</p>
        <div className="mt-3 flex items-center justify-center gap-2 text-sm">
          Riesgo <BadgeRiesgo nivel={nivel} />
        </div>
        <p className="mx-auto mt-3 max-w-sm text-sm text-slate-600">{MENSAJES[nivel]}</p>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5">
        <h3 className="text-sm font-semibold text-slate-900">Factores que más influyen</h3>
        <p className="mb-3 text-xs text-slate-500">Cambio en la probabilidad si la variable tuviera el valor típico (mediana) del dataset.</p>
        <ul className="space-y-2">
          {factores.map((f) => {
            const sube = f.contribucion > 0
            return (
              <li key={f.variable} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${sube ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  {sube ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">{f.nombre}</p>
                  <p className="text-xs text-slate-500">
                    Valor: {formatoNumero(f.valor, 2)} · típico: {formatoNumero(f.mediana, 2)}
                  </p>
                </div>
                <span className={`tabular text-sm font-semibold ${sube ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {sube ? '+' : ''}{(f.contribucion * 100).toFixed(1)} pp
                </span>
              </li>
            )
          })}
        </ul>
        {modelo && <p className="mt-4 text-xs text-slate-400">Modelo: {modelo}</p>}
      </div>
    </div>
  )
}
