/**
 * constantes.js
 * Descripción en español de cada variable del dataset y utilidades de formato.
 */

export const VARIABLES = [
  {
    clave: 'RevolvingUtilizationOfUnsecuredLines', nombre: 'Uso de crédito revolvente', corto: 'Uso revolvente',
    descripcion: 'Saldo de tarjetas y líneas personales dividido entre su límite (0.35 = 35 % usado).',
    paso: '0.01', ejemplo: 0.35,
  },
  { clave: 'age', nombre: 'Edad', corto: 'Edad', descripcion: 'Edad del solicitante en años.', paso: '1', ejemplo: 45 },
  {
    clave: 'NumberOfTime30-59DaysPastDueNotWorse', nombre: 'Atrasos de 30-59 días', corto: 'Atr. 30-59',
    descripcion: 'Veces que se atrasó entre 30 y 59 días en los últimos 2 años.', paso: '1', ejemplo: 0,
  },
  {
    clave: 'DebtRatio', nombre: 'Razón de deuda', corto: 'Razón deuda',
    descripcion: 'Pagos mensuales de deudas y gastos fijos divididos entre el ingreso mensual.',
    paso: '0.01', ejemplo: 0.3,
  },
  {
    clave: 'MonthlyIncome', nombre: 'Ingreso mensual', corto: 'Ingreso',
    descripcion: 'Ingreso bruto mensual. Si se deja vacío se usa la mediana del dataset.',
    paso: '1', ejemplo: 5400, opcional: true,
  },
  {
    clave: 'NumberOfOpenCreditLinesAndLoans', nombre: 'Créditos y préstamos abiertos', corto: 'Créditos abiertos',
    descripcion: 'Préstamos (auto, hipoteca) y líneas de crédito (tarjetas) activas.', paso: '1', ejemplo: 8,
  },
  {
    clave: 'NumberOfTimes90DaysLate', nombre: 'Atrasos de 90+ días', corto: 'Atr. 90+',
    descripcion: 'Veces que se atrasó 90 días o más.', paso: '1', ejemplo: 0,
  },
  {
    clave: 'NumberRealEstateLoansOrLines', nombre: 'Créditos hipotecarios', corto: 'Hipotecas',
    descripcion: 'Préstamos hipotecarios o líneas con garantía inmobiliaria.', paso: '1', ejemplo: 1,
  },
  {
    clave: 'NumberOfTime60-89DaysPastDueNotWorse', nombre: 'Atrasos de 60-89 días', corto: 'Atr. 60-89',
    descripcion: 'Veces que se atrasó entre 60 y 89 días en los últimos 2 años.', paso: '1', ejemplo: 0,
  },
  {
    clave: 'NumberOfDependents', nombre: 'Dependientes económicos', corto: 'Dependientes',
    descripcion: 'Personas que dependen del solicitante (sin contarlo). Opcional.',
    paso: '1', ejemplo: 1, opcional: true,
  },
]

export const NOMBRE_CORTO = Object.fromEntries(VARIABLES.map((v) => [v.clave, v.corto]))
NOMBRE_CORTO.SeriousDlqin2yrs = 'Moroso'
NOMBRE_CORTO.id = 'ID'
NOMBRE_CORTO.id_cliente = 'ID'

/** Colores por nivel de riesgo: tonos sobrios (verde, ocre, burdeos). */
export const RIESGO = {
  Bajo: { texto: 'text-bajo', hex: '#3f6b4e', fondo: '#eef3ef' },
  Medio: { texto: 'text-medio', hex: '#9a6b1f', fondo: '#f6f0e4' },
  Alto: { texto: 'text-alto', hex: '#8c2f39', fondo: '#f5e9ea' },
}

/** Umbrales de riesgo (los mismos que en backend/config.py). */
export const UMBRALES = { medio: 0.3, alto: 0.6 }

export const formatoNumero = (n, decimales = 0) =>
  n === null || n === undefined ? '—' : Number(n).toLocaleString('es-MX', { maximumFractionDigits: decimales, minimumFractionDigits: 0 })

export const formatoPorcentaje = (n, decimales = 1) =>
  n === null || n === undefined ? '—' : `${(Number(n) * 100).toFixed(decimales)} %`
