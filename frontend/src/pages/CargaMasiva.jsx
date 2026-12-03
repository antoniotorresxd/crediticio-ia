import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, Loader2, UploadCloud } from 'lucide-react'
import { api } from '../api'
import { NOMBRE_CORTO, RIESGO, VARIABLES, formatoNumero } from '../constantes'
import { Boton, Encabezado, Indicador, MensajeError, NivelRiesgo, Panel } from '../components/ui'

/** Evaluación por lote: sube un CSV, evalúa todos los clientes y permite descargar los resultados. */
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
      <Encabezado titulo="Evaluación por lote" descripcion="Sube un archivo CSV para evaluar varios clientes a la vez y descargar los resultados." />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Panel titulo="Archivo CSV">
          <div
            onClick={() => entrada.current.click()}
            onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastrando(false); seleccionar(e.dataTransfer.files[0]) }}
            className={`flex cursor-pointer flex-col items-center rounded-md border border-dashed px-6 py-10 text-center transition-colors ${
              arrastrando ? 'border-acento bg-acento-claro' : 'border-tenue/60 hover:border-acento hover:bg-suave'
            }`}
          >
            <UploadCloud className="h-8 w-8 text-acento" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Arrastra un archivo aquí o haz clic para seleccionarlo</p>
            <p className="mt-1 text-xs text-tenue">Formato CSV · máximo 50 MB</p>
            <input ref={entrada} type="file" accept=".csv" className="hidden" onChange={(e) => seleccionar(e.target.files[0])} />
          </div>

          {archivo && (
            <div className="mt-4 flex flex-col gap-3 rounded-md border border-borde bg-suave px-4 py-3 sm:flex-row sm:items-center">
              <FileSpreadsheet className="h-5 w-5 text-acento" strokeWidth={1.75} />
              <div className="flex-1 text-sm">
                <p className="font-medium">{archivo.name}</p>
                <p className="text-xs text-gris">{(archivo.size / 1024).toFixed(1)} KB</p>
              </div>
              <Boton onClick={evaluar} disabled={enviando}>
                {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
                {enviando ? 'Evaluando…' : 'Evaluar archivo'}
              </Boton>
            </div>
          )}
          {error && <div className="mt-4"><MensajeError mensaje={error} /></div>}
        </Panel>

        <Panel titulo="Formato requerido" subtitulo="Columnas con su nombre original en inglés">
          <ul className="space-y-1.5 text-xs">
            {VARIABLES.map((v) => (
              <li key={v.clave} className="flex justify-between gap-3">
                <code className="truncate text-texto" title={v.clave}>{v.clave}</code>
                <span className="shrink-0 text-gris">{v.corto}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-borde pt-3 text-xs leading-relaxed text-gris">
            Puede incluir una columna <code>id_cliente</code>; las demás columnas se ignoran.
          </p>
          <a href="/ejemplo_lote.csv" download className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-acento hover:underline">
            <Download className="h-4 w-4" /> Descargar CSV de ejemplo
          </a>
        </Panel>
      </div>

      {resultado && <Resultados resultado={resultado} />}
    </>
  )
}

function Resultados({ resultado }) {
  const variables = VARIABLES.map((v) => v.clave)
  const { Bajo, Medio, Alto } = resultado.resumen
  const pct = (n) => `${((100 * n) / resultado.total).toFixed(1)} % del total`
  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador titulo="Clientes evaluados" valor={formatoNumero(resultado.total)}
          detalle={`Probabilidad media: ${(resultado.probabilidad_media * 100).toFixed(1)} %`} />
        <Indicador titulo="Riesgo bajo" valor={formatoNumero(Bajo)} detalle={pct(Bajo)} color={RIESGO.Bajo.hex} />
        <Indicador titulo="Riesgo medio" valor={formatoNumero(Medio)} detalle={pct(Medio)} color={RIESGO.Medio.hex} />
        <Indicador titulo="Riesgo alto" valor={formatoNumero(Alto)} detalle={pct(Alto)} color={RIESGO.Alto.hex} />
      </div>

      <Panel
        titulo="Resultados por cliente"
        sinRelleno
        subtitulo={resultado.mostrados < resultado.total
          ? `Mostrando ${formatoNumero(resultado.mostrados)} de ${formatoNumero(resultado.total)} filas; el CSV contiene todas`
          : `${formatoNumero(resultado.total)} filas`}
        accion={<a href={resultado.descarga} download><Boton><Download className="h-4 w-4" /> Descargar CSV</Boton></a>}
        nota="Un guion (—) indica un valor faltante, que se completó con la mediana antes de evaluar."
      >
        <div className="max-h-[560px] overflow-auto">
          <table className="tabla">
            <thead className="sticky top-0">
              <tr>
                <th className="pl-5!">ID</th>
                <th className="text-right!">Probabilidad</th>
                <th>Riesgo</th>
                <th>Factor principal</th>
                {variables.map((c) => <th key={c} className="text-right! last:pr-5!">{NOMBRE_CORTO[c] || c}</th>)}
              </tr>
            </thead>
            <tbody>
              {resultado.resultados.map((fila, i) => (
                <tr key={i} className="hover:bg-suave">
                  <td className="pl-5! text-tenue">{fila.id_cliente}</td>
                  <td className="text-right font-semibold" style={{ color: RIESGO[fila.nivel_riesgo].hex }}>
                    {(fila.probabilidad * 100).toFixed(1)} %
                  </td>
                  <td><NivelRiesgo nivel={fila.nivel_riesgo} /></td>
                  <td className="text-gris">{fila.factor_1 || '—'}</td>
                  {variables.map((c) => <td key={c} className="text-right last:pr-5!">{formatoNumero(fila[c], 3)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
