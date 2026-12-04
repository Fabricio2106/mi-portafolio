// Datos del menu. Para completar la informacion pendiente solo hay que editar este archivo.

/** El delivery aun no esta habilitado. Cambiar a true para volver a mostrarlo en todo el sitio. */
export const DELIVERY_ENABLED = false

export type PresentationId = 'persona' | 'mediano' | 'grande'

export type Presentation = {
  id: PresentationId
  name: string
  ml: number
  /** Maximo de sabores que admite el pote. */
  maxFlavors: number
  /** Precio en soles. null = por confirmar (se muestra "Por confirmar"). */
  price: number | null
  /** Foto del pote (ruta en /public, por ejemplo '/images/potes/persona.jpg'). Si falta, se dibuja un pote. */
  image?: string
}

export const PRESENTATIONS: Presentation[] = [
  { id: 'persona', name: 'Pote personal', ml: 236, maxFlavors: 3, price: 18 },
  { id: 'mediano', name: 'Pote mediano', ml: 473, maxFlavors: 2, price: 34 },
  { id: 'grande', name: 'Pote grande', ml: 946, maxFlavors: 1, price: 60 },
]

export type Store = {
  id: string
  name: string
  address: string
  /** Búsqueda con la que el mapa ubica la sede (revisada en Google Maps). */
  mapQuery: string
  /** El mapa muestra la zona, pero falta que BLU confirme el punto exacto. */
  mapToConfirm?: boolean
  hours?: string
  /** Sede principal: va primero en las listas y es la que sale elegida por defecto. */
  main?: boolean
  /** true = dato por confirmar con BLU antes de publicarlo como definitivo. */
  toConfirm?: boolean
}

// Sedes de BLU. Direcciones entregadas por BLU; los horarios siguen por confirmar. La principal va primero.
export const STORES: Store[] = [
  { id: 'barranco', name: 'Barranco', address: 'Av. Grau 201, Barranco', mapQuery: 'BLU il gelato del barrio Av. Grau 201, Barranco', hours: '11:00 a. m. – 9:00 p. m.', main: true, toConfirm: true },
  { id: 'molina', name: 'La Molina', address: 'Santiago de Compostela 167, La Molina', mapQuery: 'Santiago de Compostela 167, La Molina, Lima, Perú', hours: '12:30 p. m. – 8:00 p. m.', toConfirm: true },
  { id: 'dasso', name: 'San Isidro · Dasso', address: 'Miguel Dasso 113, San Isidro', mapQuery: 'BLU il gelato del barrio Miguel Dasso 113, San Isidro', hours: '11:00 a. m. – 9:00 p. m.', toConfirm: true },
  { id: 'polo', name: 'Surco · El Polo II', address: 'El Polo 670, Santiago de Surco', mapQuery: 'Avenida El Polo 670, Santiago de Surco, Lima, Perú', mapToConfirm: true, hours: '12:30 p. m. – 8:00 p. m.', toConfirm: true },
]

// Sabores de las sedes que no tienen toda la vitrina. Una sede que no aparece aquí (la principal) tiene todos.
// LISTAS DE EJEMPLO: BLU debe entregar las reales. Mantener igual que backend/src/menu/menu.ts.
export const STORE_FLAVORS: Partial<Record<string, string[]>> = {
  molina: ['Berries', 'Maracumango', 'Chirimoya', 'Cioccolato', 'Stracciatella', 'Caramelo', 'Pistacchio', 'Fior', 'Café'],
  dasso: ['Berries', 'Isla', 'Granadilla', 'Cioccolato', 'Nibs', 'Nocciola', 'Canela', 'Fior', 'Not Oreo'],
  polo: ['Maracumango', 'Isla', 'Cioccolato', 'Stracciatella', 'Caramelo', 'Nocciola', 'Fior', 'Not Oreo'],
}
