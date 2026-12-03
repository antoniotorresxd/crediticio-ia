import { useRef, useState } from 'react'
import { api } from '../api'
import { NOMBRE_CORTO, RIESGO, VARIABLES, formatoNumero } from '../constantes'
import { Apartado, Boton, Cifra, Cifras, Encabezado, MensajeError, NivelRiesgo } from '../components/ui'

/** Sección 5: sube un CSV, evalúa todos los clientes y permite descargar los resultados. */
export default function CargaMasiva() {
  const [archivo, setArchivo] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [arrastrando, setArrastrando] = useState(false)
  const entrada = useRef(null)

  const seleccionar = (f) => {
    if (!f) return
    setArchivo(f)
    setError(null)
  }

  const evaluar = async () => {
    setEnviando(true)
    setError(null)
    try {
      setResultado(await api.predecirLote(archivo))
    } catch (err) {
      setError(err.detalle ? `${err.message}: ${err.detalle.join(', ')}` : err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <Encabezado numero={5} titulo="Evaluación por lote"
        descripcion="Estimación del riesgo para un conjunto de solicitantes a partir de un archivo CSV. Los resultados pueden descargarse en el mismo formato." />

      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <Apartado numero="5.1" titulo="Archivo de entrada">
          <div
            onClick={() => entrada.current.click()}
            onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastrando(false); seleccionar(e.dataTransfer.files[0]) }}
            className={`cursor-pointer border border-dashed px-6 py-10 text-center transition-colors ${
              arrastrando ? 'border-acento bg-acento-claro' : 'border-gris/50 bg-hoja hover:border-acento'
            }`}
          >
            <p className="font-serif text-[16px]">Arrastre aquí un archivo CSV o <span className="text-acento underline underline-offset-2">selecciónelo</span></p>
            <p className="mt-1 text-xs text-tenue">Tamaño máximo: 50 MB</p>
            <input ref={entrada} type="file" accept=".csv" className="hidden" onChange={(e) => seleccionar(e.target.files[0])} />
          </div>

          {archivo && (
            <div className="mt-4 flex flex-col gap-3 border-y border-regla py-3 sm:flex-row sm:items-center">
              <div className="flex-1 text-sm">
                <p className="font-medium">{archivo.name}</p>
                <p className="text-xs text-gris">{(archivo.size / 1024).toFixed(1)} KB</p>
              </div>
              <Boton onClick={evaluar} disabled={enviando}>{enviando ? 'Procesando…' : 'Evaluar archivo'}</Boton>
            </div>
          )}
          {error && <div className="mt-4"><MensajeError mensaje={error} /></div>}
        </Apartado>

        <Apartado numero="5.2" titulo="Formato requerido">
          <p className="text-sm leading-relaxed text-gris">El archivo debe contener las siguientes columnas, con sus nombres originales:</p>
          <table className="tabla mt-3 text-xs">
            <tbody>
              {VARIABLES.map((v) => (
                <tr key={v.clave}>
                  <td className="max-w-[180px] truncate px-0! font-mono text-[11px]" title={v.clave}>{v.clave}</td>
                  <td className="pr-0! text-right text-gris">{v.corto}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs leading-relaxed text-gris">Puede incluir una columna <code>id_cliente</code>; el resto de columnas se ignora.</p>
          <a href="/ejemplo_lote.csv" download className="mt-3 inline-block text-sm text-acento underline underline-offset-2">
            Descargar archivo de ejemplo (25 registros)
          </a>
        </Apartado>
      </div>

      {resultado && <Resultados resultado={resultado} />}
    </>
  )
}

function Resultados({ resultado }) {
  const variables = VARIABLES.map((v) => v.clave)
  const { Bajo, Medio, Alto } = resultado.resumen
  const pct = (n) => `${((100 * n) / resultado.total).toFixed(1)} %`
  return (
    <Apartado numero="5.3" titulo="Resultados" className="mt-12">
      <Cifras>
        <Cifra titulo="Solicitantes evaluados" valor={formatoNumero(resultado.total)}
          detalle={`Probabilidad media: ${(resultado.probabilidad_media * 100).toFixed(1)} %`} />
        <Cifra titulo="Riesgo bajo" valor={formatoNumero(Bajo)} detalle={pct(Bajo)} color={RIESGO.Bajo.hex} />
        <Cifra titulo="Riesgo medio" valor={formatoNumero(Medio)} detalle={pct(Medio)} color={RIESGO.Medio.hex} />
        <Cifra titulo="Riesgo alto" valor={formatoNumero(Alto)} detalle={pct(Alto)} color={RIESGO.Alto.hex} />
      </Cifras>

      <div className="mt-8 mb-2 flex flex-wrap items-end justify-between gap-3">
        <p className="font-serif text-[15px]">
          <span className="font-semibold">Tabla 4.</span>{' '}
          <span className="italic">
            Probabilidad estimada por solicitante
            {resultado.mostrados < resultado.total && ` (primeras ${formatoNumero(resultado.mostrados)} de ${formatoNumero(resultado.total)} filas)`}
          </span>
        </p>
        <a href={resultado.descarga} download><Boton>Descargar resultados (CSV)</Boton></a>
      </div>
      <div className="max-h-[560px] overflow-auto">
        <table className="tabla">
          <thead className="sticky top-0 bg-papel">
            <tr>
              <th>ID</th>
              <th className="text-right!">Prob.</th>
              <th>Riesgo</th>
              <th>Factor principal</th>
              {variables.map((c) => <th key={c} className="text-right!">{NOMBRE_CORTO[c] || c}</th>)}
            </tr>
          </thead>
          <tbody>
            {resultado.resultados.map((fila, i) => (
              <tr key={i} className="hover:bg-[#f4f1ea]">
                <td className="text-tenue">{fila.id_cliente}</td>
                <td className="text-right font-semibold" style={{ color: RIESGO[fila.nivel_riesgo].hex }}>
                  {(fila.probabilidad * 100).toFixed(1)} %
                </td>
                <td><NivelRiesgo nivel={fila.nivel_riesgo} /></td>
                <td className="text-gris">{fila.factor_1 || '—'}</td>
                {variables.map((c) => <td key={c} className="text-right">{formatoNumero(fila[c], 3)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-tenue">Un guion (—) en una variable indica un valor faltante, imputado con la mediana antes de la estimación.</p>
    </Apartado>
  )
}
