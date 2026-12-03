import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { api } from '../api'
import { NOMBRE_CORTO, RIESGO, formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Boton, Encabezado, Estado, Panel } from '../components/ui'
import { GraficaBarras, MapaCorrelacion } from '../components/graficas'

const FILTROS_INICIALES = { edad_min: '', edad_max: '', moroso: '' }

/** Página de datos: tabla paginada con filtros, estadística descriptiva y correlación. */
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
      <Encabezado titulo="Datos" descripcion="Registros limpios almacenados en SQLite, estadística descriptiva y correlación entre variables." />

      <Panel titulo="Registros" sinRelleno
        subtitulo={tabla.datos ? `${formatoNumero(tabla.datos.total)} registros encontrados` : 'Cargando…'}>
        <form onSubmit={aplicar} className="grid gap-3 border-b border-borde px-5 py-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <Campo etiqueta="Edad mínima">
            <input type="number" min="18" max="120" value={borrador.edad_min} placeholder="18"
              onChange={(e) => setBorrador({ ...borrador, edad_min: e.target.value })} className="entrada" />
          </Campo>
          <Campo etiqueta="Edad máxima">
            <input type="number" min="18" max="120" value={borrador.edad_max} placeholder="110"
              onChange={(e) => setBorrador({ ...borrador, edad_max: e.target.value })} className="entrada" />
          </Campo>
          <Campo etiqueta="Estado">
            <select value={borrador.moroso} onChange={(e) => setBorrador({ ...borrador, moroso: e.target.value })} className="entrada">
              <option value="">Todos</option>
              <option value="1">Morosos</option>
              <option value="0">No morosos</option>
            </select>
          </Campo>
          <Campo etiqueta="Filas por página">
            <select value={tamano} onChange={(e) => { setTamano(+e.target.value); setPagina(1) }} className="entrada">
              {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Campo>
          <div className="flex items-end gap-2">
            <Boton type="submit">Filtrar</Boton>
            <Boton type="button" variante="secundario" onClick={limpiar}>Limpiar</Boton>
          </div>
        </form>

        <Estado {...tabla}>
          {tabla.datos && (
            <>
              <TablaRegistros datos={tabla.datos} />
              <Paginacion pagina={pagina} paginas={tabla.datos.paginas} setPagina={setPagina} />
            </>
          )}
        </Estado>
      </Panel>

      <Estado {...stats}>
        {stats.datos && (
          <div className="mt-6 space-y-6">
            <Panel titulo="Estadística descriptiva" subtitulo="Calculada sobre los 149,999 registros limpios" sinRelleno
              nota="D. E. = desviación estándar; Q1 y Q3 = primer y tercer cuartil.">
              <Descriptivas filas={stats.datos.descriptivas} />
            </Panel>
            <div className="grid gap-6 lg:grid-cols-2">
              <Panel titulo="Distribución del ingreso mensual" subtitulo="Intervalos de 2,500 · recortado al percentil 99">
                <GraficaBarras datos={stats.datos.histogramas.ingreso} x="rango" y="cantidad" ejeX="Ingreso mensual" />
              </Panel>
              <Panel titulo="Matriz de correlación" subtitulo="Coeficiente de Pearson entre variables"
                nota="Los tres tipos de atraso están fuertemente correlacionados entre sí.">
                <MapaCorrelacion correlacion={stats.datos.correlacion} etiquetas={NOMBRE_CORTO} />
              </Panel>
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
      <span className="mb-1.5 block text-xs font-medium text-gris">{etiqueta}</span>
      {children}
    </label>
  )
}

function TablaRegistros({ datos }) {
  if (datos.registros.length === 0) {
    return <p className="py-12 text-center text-sm text-gris">No hay registros con esos filtros.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            {datos.columnas.map((c) => (
              <th key={c} className={c === 'id' || c === 'SeriousDlqin2yrs' ? 'first:pl-5' : 'text-right!'}>{NOMBRE_CORTO[c] || c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {datos.registros.map((fila) => (
            <tr key={fila.id} className="hover:bg-suave">
              {datos.columnas.map((c) => {
                if (c === 'id') return <td key={c} className="pl-5! text-tenue">{fila[c]}</td>
                if (c === 'SeriousDlqin2yrs') {
                  return (
                    <td key={c}>
                      <span className="rounded px-2 py-0.5 text-xs font-medium"
                        style={fila[c] ? { color: RIESGO.Alto.hex, background: RIESGO.Alto.fondo } : { color: '#52606d', background: '#f4f6f8' }}>
                        {fila[c] ? 'Sí' : 'No'}
                      </span>
                    </td>
                  )
                }
                return <td key={c} className="text-right">{formatoNumero(fila[c], 3)}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Paginacion({ pagina, paginas, setPagina }) {
  return (
    <div className="flex items-center justify-between px-5 py-3 text-sm text-gris">
      <span className="tabular">Página {formatoNumero(pagina)} de {formatoNumero(paginas)}</span>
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
  const columnas = [['media', 'Media'], ['desviacion', 'D. E.'], ['minimo', 'Mín.'], ['q1', 'Q1'],
    ['mediana', 'Mediana'], ['q3', 'Q3'], ['maximo', 'Máx.']]
  return (
    <div className="overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            <th className="pl-5!">Variable</th>
            {columnas.map(([, t]) => <th key={t} className="text-right! last:pr-5!">{t}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.variable} className="last:[&>td]:border-b-0">
              <td className="pl-5! font-medium">{f.nombre}</td>
              {columnas.map(([c]) => <td key={c} className="text-right last:pr-5!">{formatoNumero(f[c], 3)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
