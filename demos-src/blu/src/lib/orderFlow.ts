import type { PresentationId } from '../data/menu.ts'

/** Un renglon del pedido en armado: un tamano, sus sabores y cuantos potes iguales lleva. */
export type DraftPote = { uid: number; presentationId: PresentationId; qty: number }

export type OrderFlow = {
  step: number
  draft: DraftPote[]
  flavorsBy: Record<number, string[]>
  cur: number
  /** Ultimo lote enviado al pedido con "Agregar y continuar". */
  lastBatch: { draft: DraftPote[]; flavorsBy: Record<number, string[]> } | null
}

/** Pasos del pedido, en orden. */
export const ORDER_STEP = { STORE: 0, POTS: 1, FLAVORS: 2, PICKUP: 3 } as const

// sessionStorage: sobrevive a recargar la pagina, pero se pierde al cerrar la pestana.
// "v2": cambió la numeración de los pasos al ponerse primero la sede.
const KEY = 'blu_order_flow_v2'

export function loadOrderFlow(): OrderFlow | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as OrderFlow) : null
  } catch {
    return null
  }
}

export function saveOrderFlow(flow: OrderFlow) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(flow))
  } catch {
    /* sin almacenamiento: el avance vive solo en memoria */
  }
}

export function clearOrderFlow() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* nada que limpiar */
  }
}
