import { useState } from 'react'
import { api } from '../api'
import { NOMBRE_CORTO, RIESGO, formatoNumero } from '../constantes'
import { useDatos } from '../hooks'
import { Apartado, Boton, Encabezado, Estado, Figura } from '../components/ui'
import { GraficaBarras, MapaCorrelacion } from '../components/graficas'

const FILTROS_INICIALES = { edad_min: '', edad_max: '', moroso: '' }

/** Sección 2: tabla paginada con filtros, estadística descriptiva y correlación. */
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
      <Encabezado numero={2} titulo="Exploración de datos"
        descripcion="Registros depurados almacenados en la base de datos SQLite, junto con su estadística descriptiva y la correlación entre variables." />

      <Apartado numero="2.1" titulo="Registros">
        <form onSubmit={aplicar} className="mb-4 grid gap-4 border-y border-regla py-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <Campo etiqueta="Edad mínima">
            <input type="number" min="18" max="120" value={borrador.edad_min} placeholder="18"
              onChange={(e) => setBorrador({ ...borrador, edad_min: e.target.value })} className="entrada" />
          </Campo>
          <Campo etiqueta="Edad máxima">
            <input type="number" min="18" max="120" value={borrador.edad_max} placeholder="110"
              onChange={(e) => setBorrador({ ...borrador, edad_max: e.target.value })} className="entrada" />
          </Campo>
          <Campo etiqueta="Clase">
            <select value={borrador.moroso} onChange={(e) => setBorrador({ ...borrador, moroso: e.target.value })} className="entrada">
              <option value="">Todas</option>
              <option value="1">Moroso (1)</option>
              <option value="0">No moroso (0)</option>
            </select>
          </Campo>
          <Campo etiqueta="Filas por página">
            <select value={tamano} onChange={(e) => { setTamano(+e.target.value); setPagina(1) }} className="entrada">
              {[10, 20, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </Campo>
          <div className="flex items-end gap-2">
            <Boton type="submit">Aplicar filtros</Boton>
            <Boton type="button" variante="secundario" onClick={limpiar}>Restablecer</Boton>
          </div>
        </form>

        <Estado {...tabla}>
          {tabla.datos && (
            <>
              <p className="mb-2 font-serif text-[15px]">
                <span className="font-semibold">Tabla 1.</span>{' '}
                <span className="italic">Registros del conjunto de datos ({formatoNumero(tabla.datos.total)} coincidencias)</span>
              </p>
              <TablaRegistros datos={tabla.datos} />
              <Paginacion pagina={pagina} paginas={tabla.datos.paginas} setPagina={setPagina} />
            </>
          )}
        </Estado>
      </Apartado>

      <Estado {...stats}>
        {stats.datos && (
          <div className="mt-12 space-y-12">
            <Apartado numero="2.2" titulo="Estadística descriptiva">
              <p className="mb-2 font-serif text-[15px]">
                <span className="font-semibold">Tabla 2.</span> <span className="italic">Medidas de tendencia central y dispersión de los datos depurados</span>
              </p>
              <Descriptivas filas={stats.datos.descriptivas} />
            </Apartado>

            <Apartado numero="2.3" titulo="Distribución y correlación">
              <div className="grid gap-6 lg:grid-cols-2">
                <Figura numero={5} titulo="Distribución del ingreso mensual" nota="Intervalos de 2,500; ingreso recortado al percentil 99.">
                  <GraficaBarras datos={stats.datos.histogramas.ingreso} x="rango" y="cantidad" ejeX="Ingreso mensual" />
                </Figura>
                <Figura numero={6} titulo="Matriz de correlación de Pearson"
                  nota="Se muestra el triángulo inferior. Los atrasos de 30-59, 60-89 y 90+ días están fuertemente correlacionados entre sí.">
                  <MapaCorrelacion correlacion={stats.datos.correlacion} etiquetas={NOMBRE_CORTO} />
                </Figura>
              </div>
            </Apartado>
          </div>
        )}
      </Estado>
    </>
  )
}

function Campo({ etiqueta, children }) {
  return (
    <label className="block">
      <span className="rotulo mb-1.5 block">{etiqueta}</span>
      {children}
    </label>
  )
}

function TablaRegistros({ datos }) {
  if (datos.registros.length === 0) {
    return <p className="border-y border-tinta py-10 text-center font-serif text-gris italic">No hay registros que cumplan los filtros.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="tabla">
        <thead>
          <tr>
            {datos.columnas.map((c) => (
              <th key={c} className={c === 'id' || c === 'SeriousDlqin2yrs' ? '' : 'text-right!'}>{NOMBRE_CORTO[c] || c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {datos.registros.map((fila) => (
            <tr key={fila.id} className="hover:bg-[#f4f1ea]">
              {datos.columnas.map((c) => {
                if (c === 'id') return <td key={c} className="text-tenue">{fila[c]}</td>
                if (c === 'SeriousDlqin2yrs') {
                  return (
                    <td key={c} style={{ color: fila[c] ? RIESGO.Alto.hex : undefined }} className={fila[c] ? 'font-medium' : 'text-gris'}>
                      {fila[c] ? 'Sí' : 'No'}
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
    <div className="mt-3 flex items-center justify-between text-sm text-gris">
      <span className="tabular">Página {formatoNumero(pagina)} de {formatoNumero(paginas)}</span>
      <div className="flex gap-2">
        <Boton variante="secundario" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>← Anterior</Boton>
        <Boton variante="secundario" disabled={pagina >= paginas} onClick={() => setPagina(pagina + 1)}>Siguiente →</Boton>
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
            <th>Variable</th>
            {columnas.map(([, t]) => <th key={t} className="text-right!">{t}</th>)}
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.variable}>
              <td>{f.nombre}</td>
              {columnas.map(([c]) => <td key={c} className="text-right">{formatoNumero(f[c], 3)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-tenue">D. E. = desviación estándar; Q1 y Q3 = primer y tercer cuartil. n = 149,999.</p>
    </div>
  )
}
