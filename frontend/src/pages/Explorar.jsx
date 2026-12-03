import { useState } from 'react'
import { ChevronLeft, ChevronRight, Filter } from 'lucide-react'
import { api } from '../api'
import { NOMBRE_CORTO, formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Boton, Encabezado, Estado, Tarjeta } from '../components/ui'
import { GraficaBarras, MapaCorrelacion } from '../components/graficas'

const FILTROS_INICIALES = { edad_min: '', edad_max: '', moroso: '' }

/** Explorador de datos: tabla paginada con filtros y estadística descriptiva. */
export default function Explorar() {
  const [borrador, setBorrador] = useState(FILTROS_INICIALES)   // lo que el usuario escribe
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)     // filtros aplicados
  const [pagina, setPagina] = useState(1)
  const [tamano, setTamano] = useState(20)

  const tabla = useDatos(() => api.registros({ ...filtros, page: pagina, size: tamano }), [filtros, pagina, tamano])
  const stats = useDatos(() => api.estadisticas())

  const aplicar = (e) => {
    e.preventDefault()
    setFiltros(borrador)
    setPagina(1)
  }
  const limpiar = () => {
    setBorrador(FILTROS_INICIALES)
    setFiltros(FILTROS_INICIALES)
    setPagina(1)
  }

  return (
    <>
      <Encabezado titulo="Explorar datos" descripcion="Registros ya limpios almacenados en SQLite." />

      <Tarjeta className="mb-6">
        <form onSubmit={aplicar} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <Campo etiqueta="Edad mínima">
            <input type="number" min="18" max="120" value={borrador.edad_min} placeholder="Ej. 25"
              onChange={(e) => setBorrador({ ...borrador, edad_min: e.target.value })} className="entrada" />
          </Campo>
          <Campo etiqueta="Edad máxima">
            <input type="number" min="18" max="120" value={borrador.edad_max} placeholder="Ej. 60"
              onChange={(e) => setBorrador({ ...borrador, edad_max: e.target.value })} className="entrada" />
          </Campo>
          <Campo etiqueta="Estado">
            <select value={borrador.moroso} onChange={(e) => setBorrador({ ...borrador, moroso: e.target.value })} className="entrada">
              <option value="">Todos</option>
              <option value="1">Morosos</option>
              <option value="0">No morosos</option>
            </select>
          </Campo>
          <div className="flex items-end gap-2">
            <Boton type="submit"><Filter className="h-4 w-4" /> Filtrar</Boton>
            <Boton type="button" variante="secundario" onClick={limpiar}>Limpiar</Boton>
          </div>
        </form>
      </Tarjeta>

      <Tarjeta
        titulo="Registros"
        subtitulo={tabla.datos ? `${formatoNumero(tabla.datos.total)} registros encontrados` : ' '}
        accion={
          <select value={tamano} onChange={(e) => { setTamano(+e.target.value); setPagina(1) }} className="entrada w-auto py-1.5">
            {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n} por página</option>)}
          </select>
        }
      >
        <Estado {...tabla}>
          {tabla.datos && (
            <>
              <TablaRegistros datos={tabla.datos} />
              <Paginacion pagina={pagina} paginas={tabla.datos.paginas} setPagina={setPagina} />
            </>
          )}
        </Estado>
      </Tarjeta>

      <Estado {...stats}>
        {stats.datos && (
          <div className="mt-6 space-y-6">
            <Tarjeta titulo="Estadística descriptiva" subtitulo="Calculada sobre los datos limpios">
              <Descriptivas filas={stats.datos.descriptivas} />
            </Tarjeta>
            <div className="grid gap-6 lg:grid-cols-2">
              <Tarjeta titulo="Distribución del ingreso mensual" subtitulo="Intervalos de 2,500">
                <GraficaBarras datos={stats.datos.histogramas.ingreso} x="rango" y="cantidad" color="#0ea5e9" />
              </Tarjeta>
              <Tarjeta titulo="Matriz de correlación" subtitulo="Coeficiente de Pearson entre variables">
                <MapaCorrelacion correlacion={stats.datos.correlacion} etiquetas={NOMBRE_CORTO} />
              </Tarjeta>
            </div>
          </div>
        )}
      </Estado>
    </>
  )
}

function Campo({ etiqueta, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-600">{etiqueta}</span>
      {children}
    </label>
  )
}

function TablaRegistros({ datos }) {
  if (datos.registros.length === 0) {
    return <p className="py-10 text-center text-sm text-slate-500">No hay registros con esos filtros.</p>
  }
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="tabular w-full text-sm">
        <thead>
          <tr className="border-y border-slate-100 bg-slate-50 text-left text-xs text-slate-500">
            {datos.columnas.map((c) => <th key={c} className="whitespace-nowrap px-4 py-2.5 font-medium">{NOMBRE_CORTO[c] || c}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {datos.registros.map((fila) => (
            <tr key={fila.id} className="hover:bg-slate-50/70">
              {datos.columnas.map((c) => (
                <td key={c} className="whitespace-nowrap px-4 py-2 text-slate-700">
                  {c === 'SeriousDlqin2yrs' ? (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${fila[c] ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                      {fila[c] ? 'Sí' : 'No'}
                    </span>
                  ) : c === 'id' ? fila[c] : formatoNumero(fila[c], 3)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Paginacion({ pagina, paginas, setPagina }) {
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
      <span>Página {formatoNumero(pagina)} de {formatoNumero(paginas)}</span>
      <div className="flex gap-2">
        <Boton variante="secundario" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>
          <ChevronLeft className="h-4 w-4" /> Anterior
        </Boton>
        <Boton variante="secundario" disabled={pagina >= paginas} onClick={() => setPagina(pagina + 1)}>
          Siguiente <ChevronRight className="h-4 w-4" />
        </Boton>
      </div>
    </div>
  )
}

function Descriptivas({ filas }) {
  const columnas = [['media', 'Media'], ['desviacion', 'Desv. est.'], ['minimo', 'Mín'], ['q1', 'Q1'],
    ['mediana', 'Mediana'], ['q3', 'Q3'], ['maximo', 'Máx']]
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="tabular w-full text-sm">
        <thead>
          <tr className="border-y border-slate-100 bg-slate-50 text-xs text-slate-500">
            <th className="px-4 py-2.5 text-left font-medium">Variable</th>
            {columnas.map(([, t]) => <th key={t} className="px-4 py-2.5 text-right font-medium">{t}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {filas.map((f) => (
            <tr key={f.variable}>
              <td className="whitespace-nowrap px-4 py-2 font-medium text-slate-700">{f.nombre}</td>
              {columnas.map(([c]) => <td key={c} className="px-4 py-2 text-right text-slate-600">{formatoNumero(f[c], 3)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
