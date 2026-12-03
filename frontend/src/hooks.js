import { useCallback, useEffect, useState } from 'react'

/**
 * useDatos: ejecuta una función asíncrona (llamada a la API) y expone
 * { datos, cargando, error, recargar } para manejar los estados de la página.
 */
export function useDatos(funcion, dependencias = []) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cargar = useCallback(funcion, dependencias)

  const recargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      setDatos(await cargar())
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [cargar])

  useEffect(() => {
    recargar()
  }, [recargar])

  return { datos, cargando, error, recargar }
}
