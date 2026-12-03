import { useRef, useState } from 'react'
import { Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { api } from '../api'
import { VARIABLES } from '../constantes'
import { Boton, Encabezado, MensajeError, Tarjeta } from '../components/ui'
import ResultadoRiesgo from '../components/ResultadoRiesgo'

const VACIO = Object.fromEntries(VARIABLES.map((v) => [v.clave, '']))
const EJEMPLO = Object.fromEntries(VARIABLES.map((v) => [v.clave, String(v.ejemplo)]))
const EJEMPLO_RIESGOSO = {
  ...EJEMPLO,
  RevolvingUtilizationOfUnsecuredLines: '0.95', age: '29', 'NumberOfTime30-59DaysPastDueNotWorse': '2',
  NumberOfTimes90DaysLate: '1', 'NumberOfTime60-89DaysPastDueNotWorse': '1', MonthlyIncome: '2800', DebtRatio: '0.6',
}

/** Formulario para evaluar a un cliente y ver su nivel de riesgo. */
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
      <Encabezado titulo="Evaluar cliente" descripcion="Captura los datos del solicitante para estimar su probabilidad de incumplimiento.">
        <div className="flex gap-2">
          <Boton variante="secundario" type="button" onClick={() => setValores(EJEMPLO)}>Ejemplo bajo riesgo</Boton>
          <Boton variante="secundario" type="button" onClick={() => setValores(EJEMPLO_RIESGOSO)}>Ejemplo alto riesgo</Boton>
        </div>
      </Encabezado>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <Tarjeta titulo="Datos del cliente" subtitulo="Los campos marcados como opcionales se imputan con la mediana si se dejan vacíos.">
          <form onSubmit={enviar}>
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
              {VARIABLES.map((v) => (
                <label key={v.clave} className="block">
                  <span className="flex items-baseline justify-between text-sm font-medium text-slate-700">
                    {v.nombre}
                    {v.opcional && <span className="text-xs font-normal text-slate-400">opcional</span>}
                  </span>
                  <span className="mb-1.5 block text-xs text-slate-500">{v.descripcion}</span>
                  <input
                    type="number" step={v.paso} min="0" required={!v.opcional}
                    value={valores[v.clave]} placeholder={`Ej. ${v.ejemplo}`}
                    onChange={(e) => cambiar(v.clave, e.target.value)}
                    className={`entrada ${erroresCampo[v.clave] ? 'ring-rose-400' : ''}`}
                  />
                  {erroresCampo[v.clave] && <span className="mt-1 block text-xs text-rose-600">{erroresCampo[v.clave]}</span>}
                </label>
              ))}
            </div>
            {error && <div className="mt-5"><MensajeError mensaje={error} /></div>}
            <div className="mt-6 flex gap-2">
              <Boton type="submit" disabled={enviando}>
                {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {enviando ? 'Evaluando…' : 'Evaluar riesgo'}
              </Boton>
              <Boton type="button" variante="secundario" onClick={() => { setValores(VACIO); setResultado(null); setError(null) }}>
                <RotateCcw className="h-4 w-4" /> Limpiar
              </Boton>
            </div>
          </form>
        </Tarjeta>

        <div ref={panelResultado} className="lg:sticky lg:top-8 lg:self-start">
        <Tarjeta titulo="Resultado">
          {resultado ? (
            <ResultadoRiesgo resultado={resultado} />
          ) : (
            <div className="py-16 text-center text-sm text-slate-400">
              Completa el formulario y presiona <strong>Evaluar riesgo</strong> para ver el resultado.
            </div>
          )}
        </Tarjeta>
        </div>
      </div>
    </>
  )
}
