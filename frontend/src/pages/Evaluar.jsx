import { useRef, useState } from 'react'
import { api } from '../api'
import { VARIABLES } from '../constantes'
import { Boton, Encabezado, MensajeError } from '../components/ui'
import ResultadoRiesgo from '../components/ResultadoRiesgo'

const VACIO = Object.fromEntries(VARIABLES.map((v) => [v.clave, '']))
const EJEMPLO = Object.fromEntries(VARIABLES.map((v) => [v.clave, String(v.ejemplo)]))
const EJEMPLO_RIESGOSO = {
  ...EJEMPLO,
  RevolvingUtilizationOfUnsecuredLines: '0.95', age: '29', 'NumberOfTime30-59DaysPastDueNotWorse': '2',
  NumberOfTimes90DaysLate: '1', 'NumberOfTime60-89DaysPastDueNotWorse': '1', MonthlyIncome: '2800', DebtRatio: '0.6',
}

/** Sección 4: formulario para evaluar a un solicitante. */
export default function Evaluar() {
  const [valores, setValores] = useState(VACIO)
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [erroresCampo, setErroresCampo] = useState({})
  const panelResultado = useRef(null)

  const cambiar = (clave, valor) => {
    setValores({ ...valores, [clave]: valor })
    setErroresCampo({ ...erroresCampo, [clave]: undefined })
  }

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError(null)
    setErroresCampo({})
    try {
      setResultado(await api.predecir(valores))
      // En pantallas pequeñas el resultado queda debajo del formulario: se desplaza hasta él
      if (window.innerWidth < 1024) panelResultado.current?.scrollIntoView({ behavior: 'smooth' })
    } catch (err) {
      setError(err.message)
      setErroresCampo(err.campos || {})
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Encabezado numero={4} titulo="Evaluación individual"
        descripcion="Introduzca las características del solicitante para estimar su probabilidad de presentar un atraso de 90 días o más en los próximos dos años." />

      <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
        <form onSubmit={enviar}>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold">Datos del solicitante</h2>
            <p className="text-sm text-gris">
              Casos de ejemplo:{' '}
              <button type="button" onClick={() => setValores(EJEMPLO)} className="text-acento underline underline-offset-2">riesgo bajo</button>
              {' · '}
              <button type="button" onClick={() => setValores(EJEMPLO_RIESGOSO)} className="text-acento underline underline-offset-2">riesgo alto</button>
            </p>
          </div>

          <div className="border-t border-tinta">
            {VARIABLES.map((v, i) => (
              <label key={v.clave} className="grid gap-x-6 gap-y-1.5 border-b border-regla py-3.5 sm:grid-cols-[1fr_200px] sm:items-center">
                <span>
                  <span className="text-sm font-medium">
                    <span className="tabular mr-2 font-serif text-tenue">{i + 1}.</span>{v.nombre}
                    {v.opcional && <span className="ml-2 text-xs font-normal text-tenue italic">(opcional)</span>}
                  </span>
                  <span className="mt-0.5 block pl-6 text-xs leading-relaxed text-gris">{v.descripcion}</span>
                  {erroresCampo[v.clave] && <span className="mt-1 block pl-6 text-xs text-alto">{erroresCampo[v.clave]}</span>}
                </span>
                <input
                  type="number" step={v.paso} min="0" required={!v.opcional}
                  value={valores[v.clave]} placeholder={String(v.ejemplo)}
                  onChange={(e) => cambiar(v.clave, e.target.value)}
                  className={`entrada tabular text-right ${erroresCampo[v.clave] ? 'border-alto' : ''}`}
                />
              </label>
            ))}
          </div>

          {error && <div className="mt-5"><MensajeError mensaje={error} /></div>}
          <div className="mt-6 flex gap-2">
            <Boton type="submit" disabled={enviando}>{enviando ? 'Calculando…' : 'Estimar riesgo'}</Boton>
            <Boton type="button" variante="secundario" onClick={() => { setValores(VACIO); setResultado(null); setError(null) }}>
              Limpiar formulario
            </Boton>
          </div>
        </form>

        <div ref={panelResultado} className="lg:sticky lg:top-10 lg:self-start">
          <div className="border border-regla bg-hoja p-6">
            <h2 className="mb-4 font-serif text-xl font-semibold">Resultado</h2>
            {resultado ? (
              <ResultadoRiesgo resultado={resultado} />
            ) : (
              <p className="py-12 font-serif text-[15px] leading-relaxed text-gris italic">
                El resultado aparecerá aquí una vez que se complete el formulario y se pulse «Estimar riesgo».
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
