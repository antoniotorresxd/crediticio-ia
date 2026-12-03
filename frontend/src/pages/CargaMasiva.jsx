import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, Loader2, UploadCloud } from 'lucide-react'
import { api } from '../api'
import { NOMBRE_CORTO, RIESGO, VARIABLES, formatoNumero } from '../constantes'
import { BadgeRiesgo, Boton, Encabezado, Kpi, MensajeError, Tarjeta } from '../components/ui'

/** Carga masiva: sube un CSV, evalúa todos los clientes y permite descargar los resultados. */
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
      <Encabezado titulo="Carga masiva" descripcion="Evalúa muchos clientes a la vez subiendo un archivo CSV." />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Tarjeta>
          <div
            onClick={() => entrada.current.click()}
            onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
            onDragLeave={() => setArrastrando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastrando(false); seleccionar(e.dataTransfer.files[0]) }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
              arrastrando ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
            }`}
          >
            <UploadCloud className="h-10 w-10 text-indigo-500" />
            <p className="mt-3 font-medium text-slate-700">Arrastra un CSV aquí o haz clic para seleccionarlo</p>
            <p className="mt-1 text-xs text-slate-500">Máximo 50 MB</p>
            <input ref={entrada} type="file" accept=".csv" className="hidden" onChange={(e) => seleccionar(e.target.files[0])} />
          </div>

          {archivo && (
            <div className="mt-4 flex flex-col gap-3 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center">
              <FileSpreadsheet className="h-6 w-6 text-emerald-600" />
              <div className="flex-1 text-sm">
                <p className="font-medium text-slate-700">{archivo.name}</p>
                <p className="text-xs text-slate-500">{(archivo.size / 1024).toFixed(1)} KB</p>
              </div>
              <Boton onClick={evaluar} disabled={enviando}>
                {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {enviando ? 'Evaluando…' : 'Evaluar clientes'}
              </Boton>
            </div>
          )}
          {error && <div className="mt-4"><MensajeError mensaje={error} /></div>}
        </Tarjeta>

        <Tarjeta titulo="Formato del archivo">
          <p className="text-sm text-slate-600">El CSV debe incluir estas 10 columnas (con los nombres originales en inglés):</p>
          <ul className="mt-3 space-y-1 text-xs">
            {VARIABLES.map((v) => (
              <li key={v.clave} className="flex justify-between gap-2">
                <code className="truncate text-slate-700">{v.clave}</code>
                <span className="shrink-0 text-slate-400">{v.corto}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">Puede incluir una columna <code>id_cliente</code>; las demás se ignoran.</p>
          <a href="/ejemplo_lote.csv" download className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500">
            <Download className="h-4 w-4" /> Descargar CSV de ejemplo
          </a>
        </Tarjeta>
      </div>

      {resultado && <Resultados resultado={resultado} />}
    </>
  )
}

function Resultados({ resultado }) {
  const columnas = ['id_cliente', ...VARIABLES.map((v) => v.clave)]
  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi titulo="Clientes evaluados" valor={formatoNumero(resultado.total)}
          detalle={`Probabilidad media: ${(resultado.probabilidad_media * 100).toFixed(1)} %`} />
        <Kpi titulo="Riesgo bajo" valor={formatoNumero(resultado.resumen.Bajo)} color="emerald" />
        <Kpi titulo="Riesgo medio" valor={formatoNumero(resultado.resumen.Medio)} color="amber" />
        <Kpi titulo="Riesgo alto" valor={formatoNumero(resultado.resumen.Alto)} color="rose" />
      </div>

      <Tarjeta
        titulo="Resultados"
        subtitulo={resultado.mostrados < resultado.total
          ? `Mostrando ${formatoNumero(resultado.mostrados)} de ${formatoNumero(resultado.total)} filas; el CSV contiene todas.`
          : `${formatoNumero(resultado.total)} filas`}
        accion={
          <a href={resultado.descarga} download>
            <Boton><Download className="h-4 w-4" /> Descargar CSV</Boton>
          </a>
        }
      >
        <div className="-mx-5 max-h-[560px] overflow-auto">
          <table className="tabular w-full text-sm">
            <thead className="sticky top-0 bg-slate-50">
              <tr className="border-y border-slate-100 text-left text-xs text-slate-500">
                {columnas.map((c) => <th key={c} className="whitespace-nowrap px-4 py-2.5 font-medium">{NOMBRE_CORTO[c] || c}</th>)}
                <th className="px-4 py-2.5 font-medium">Probabilidad</th>
                <th className="px-4 py-2.5 font-medium">Riesgo</th>
                <th className="px-4 py-2.5 font-medium">Factor principal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resultado.resultados.map((fila, i) => (
                <tr key={i} className="hover:bg-slate-50/70">
                  {columnas.map((c) => <td key={c} className="whitespace-nowrap px-4 py-2 text-slate-600">{c === 'id_cliente' ? fila[c] : formatoNumero(fila[c], 3)}</td>)}
                  <td className="px-4 py-2 font-semibold" style={{ color: RIESGO[fila.nivel_riesgo].hex }}>
                    {(fila.probabilidad * 100).toFixed(1)} %
                  </td>
                  <td className="px-4 py-2"><BadgeRiesgo nivel={fila.nivel_riesgo} /></td>
                  <td className="whitespace-nowrap px-4 py-2 text-slate-600">{fila.factor_1 || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>
    </div>
  )
}
