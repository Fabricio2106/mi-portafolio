// Maqueta: lista de vitrina entregada por BLU (sin precios ni descripciones).
export type Flavor = { name: string; type: 'sorbete' | 'gelato' }

export const SORBETES = ['Berries', 'Maracumango', 'Isla', 'Chirimoya', 'Granadilla']
export const GELATOS = [
  'Cioccolato',
  'Nibs',
  'Stracciatella',
  'Caramelo',
  'Pistacchio',
  'Nocciola',
  'Canela',
  'Fior',
  'Café',
  'Not Oreo',
]

export type FlavorInfo = {
  /** Archivo en /public/images/helados. */
  file: string
  /** Nombre completo de carta, segun el nombre de la foto entregada por BLU. */
  fullName: string
  /** Descripcion del sabor. Pendiente: BLU no la ha entregado, no se inventa. */
  description?: string
}

// Informacion de vitrina. La llave es el nombre del sabor tal como se muestra.
// Para agregar la descripcion de un sabor basta con completar `description`.
const FLAVOR_INFO: Record<string, FlavorInfo> = {
  Berries: { file: 'Sorbetto-de-Fresarándanos.jpeg', fullName: 'Sorbetto de Fresarándanos' },
  Maracumango: { file: 'Sorbetto-de-Maracumango.jpeg', fullName: 'Sorbetto de Maracumango' },
  Isla: { file: 'Sorbetto-de-Banana-de-la-Isla.jpeg', fullName: 'Sorbetto de Banana de la Isla' },
  Chirimoya: { file: 'Sorbetto-de-Chirimoya.jpeg', fullName: 'Sorbetto de Chirimoya' },
  Granadilla: { file: 'Sorbetto-de-Granadilla.jpeg', fullName: 'Sorbetto de Granadilla' },
  Cioccolato: { file: 'Gelato-de-Cioccolato.jpeg', fullName: 'Gelato de Cioccolato' },
  Nibs: { file: 'Gelato-de-Choconibs.jpeg', fullName: 'Gelato de Choconibs' },
  Stracciatella: { file: 'Gelato-de-Stracciatella.jpeg', fullName: 'Gelato de Stracciatella' },
  Caramelo: { file: 'Gelato-de-Caramelo-Salado.jpeg', fullName: 'Gelato de Caramelo Salado' },
  Pistacchio: { file: 'Gelato-de-Pistacchio-Nostro.jpeg', fullName: 'Gelato de Pistacchio Nostro' },
  Nocciola: { file: 'Gelato-de-Nocciola.jpeg', fullName: 'Gelato de Nocciola' },
  Canela: { file: 'Gelato-de-Canela.jpeg', fullName: 'Gelato de Canela' },
  Fior: { file: 'Gelato-de-Fiordilatte.jpeg', fullName: 'Gelato de Fiordilatte' },
  Café: { file: 'Gelato-de-Café.jpeg', fullName: 'Gelato de Café' },
  'Not Oreo': { file: 'Gelato-de-NotOreo.jpeg', fullName: 'Gelato de Not Oreo' },
}

// Color decorativo del punto de cada sabor en la pantalla de pedido (movil). No es un dato de BLU.
const FLAVOR_COLOR: Record<string, string> = {
  Berries: '#e8799f',
  Maracumango: '#f5a623',
  Isla: '#f6dd8a',
  Chirimoya: '#b7d77a',
  Granadilla: '#f08a24',
  Cioccolato: '#6b3f2a',
  Nibs: '#8f6074',
  Stracciatella: '#f5e6cc',
  Caramelo: '#d0903f',
  Pistacchio: '#c9d36a',
  Nocciola: '#d8b48a',
  Canela: '#b9703f',
  Fior: '#fbeea8',
  Café: '#5a3b24',
  'Not Oreo': '#9a9a9a',
}

export const flavorColor = (name: string) => FLAVOR_COLOR[name] ?? '#cfd8e3'

export const flavorInfo = (name: string): FlavorInfo | undefined => FLAVOR_INFO[name]

/** Ruta de la foto del sabor, o undefined si todavia no tiene. */
export const flavorImage = (name: string) => {
  const info = FLAVOR_INFO[name]
  return info ? encodeURI(`${import.meta.env.BASE_URL}images/helados/${info.file}`) : undefined
}

export const FLAVORS: Flavor[] = [
  ...SORBETES.map((name) => ({ name, type: 'sorbete' as const })),
  ...GELATOS.map((name) => ({ name, type: 'gelato' as const })),
]