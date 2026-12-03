/**
 * api.js
 * Funciones para comunicarse con el backend Flask. Todas las rutas usan el
 * prefijo /api (nginx o Vite lo redirigen al servicio de la API).
 */

const BASE = '/api'

/** Hace una petición y devuelve el JSON; si falla lanza un Error con el mensaje del backend. */
async function solicitar(ruta, opciones = {}) {
  let respuesta
  try {
    respuesta = await fetch(`${BASE}${ruta}`, opciones)
  } catch {
    throw new Error('No se pudo conectar con el servidor')
  }
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) {
    const error = new Error(datos.error || `Error ${respuesta.status}`)
    error.campos = datos.campos        // errores por campo (validación del formulario)
    error.detalle = datos.faltantes    // columnas faltantes (carga masiva)
    throw error
  }
  return datos
}

/** Convierte un objeto en query string, omitiendo valores vacíos. */
function query(parametros) {
  const limpios = Object.entries(parametros).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  return limpios.length ? '?' + new URLSearchParams(limpios).toString() : ''
}

export const api = {
  salud: () => solicitar('/health'),
  resumen: () => solicitar('/dataset/resumen'),
  registros: (filtros) => solicitar('/dataset/registros' + query(filtros)),
  estadisticas: () => solicitar('/stats'),
  metricas: () => solicitar('/modelo/metricas'),
  historial: () => solicitar('/predicciones'),
  predecir: (datos) =>
    solicitar('/predecir', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    }),
  predecirLote: (archivo) => {
    const formulario = new FormData()
    formulario.append('archivo', archivo)
    return solicitar('/predecir/lote', { method: 'POST', body: formulario })
  },
}
