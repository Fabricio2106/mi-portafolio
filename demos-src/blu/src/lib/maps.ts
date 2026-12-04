/** Enlace de Google Maps para buscar una sede de BLU por su direccion. */
export const mapsUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`BLU gelato ${address}`)}`

// Opcional: con una clave de Maps Embed API (gratis) se usa la forma oficial de Google.
const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY

/** Dirección del mapa que se muestra dentro de la página. Sin clave usa el mapa insertable simple de Google. */
export const mapEmbedUrl = (query: string) => {
  const q = encodeURIComponent(query)
  return MAPS_KEY
    ? `https://www.google.com/maps/embed/v1/place?key=${MAPS_KEY}&q=${q}&language=es`
    : `https://www.google.com/maps?q=${q}&hl=es&z=16&output=embed`
}
