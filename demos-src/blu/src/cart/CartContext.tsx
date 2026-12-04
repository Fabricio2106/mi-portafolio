import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { PRESENTATIONS, type PresentationId } from '../data/menu.ts'
import { sumPrices } from '../lib/format.ts'
import { findStore, missingFlavors } from '../lib/stores.ts'

export type CartItem = {
  id: string
  presentationId: PresentationId
  flavors: string[]
  qty: number
}

type CartValue = {
  items: CartItem[]
  count: number
  total: number | null
  /** Agrega un pote; si ya hay uno igual (mismo tamano y sabores) suma a su cantidad. */
  add: (item: Omit<CartItem, 'id'>) => void
  /** Quita del pedido esa cantidad de un pote igual; sirve para deshacer un `add`. */
  take: (item: Omit<CartItem, 'id'>) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  /** Sede elegida para recoger; null si todavía no eligió. */
  storeId: string | null
  /** Cambia la sede y saca del pedido los potes que lleven sabores que ella no tiene. */
  setStore: (storeId: string) => void
}

const KEY = 'blu_cart'
const STORE_KEY = 'blu_store'

function loadStore(): string | null {
  try {
    return findStore(localStorage.getItem(STORE_KEY))?.id ?? null
  } catch {
    return null
  }
}
const CartContext = createContext<CartValue | null>(null)

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

const sameItem = (a: Omit<CartItem, 'id'>, b: Omit<CartItem, 'id'>) =>
  a.presentationId === b.presentationId && [...a.flavors].sort().join('|') === [...b.flavors].sort().join('|')

export function itemPrice(item: CartItem): number | null {
  const price = PRESENTATIONS.find((p) => p.id === item.presentationId)?.price ?? null
  return price === null ? null : price * item.qty
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)
  const [storeId, setStoreId] = useState<string | null>(loadStore)

  useEffect(() => {
    try {
      if (storeId) localStorage.setItem(STORE_KEY, storeId)
    } catch {
      /* sin almacenamiento: la sede vive solo en memoria */
    }
  }, [storeId])

  const setStore = useCallback((next: string) => {
    setStoreId(next)
    setItems((prev) => prev.filter((i) => missingFlavors(next, i.flavors).length === 0))
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      /* sin almacenamiento: el carrito vive solo en memoria */
    }
  }, [items])

  const add = useCallback((item: Omit<CartItem, 'id'>) => {
    setItems((prev) => {
      const found = prev.find((i) => sameItem(i, item))
      if (!found) return [...prev, { ...item, id: crypto.randomUUID() }]
      return prev.map((i) => (i === found ? { ...i, qty: Math.min(20, i.qty + item.qty) } : i))
    })
  }, [])
  const take = useCallback((item: Omit<CartItem, 'id'>) => {
    setItems((prev) =>
      prev.flatMap((i) => {
        if (!sameItem(i, item)) return [i]
        return i.qty - item.qty > 0 ? [{ ...i, qty: i.qty - item.qty }] : []
      }),
    )
  }, [])
  const setQty = useCallback((id: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(20, qty)) } : i)))
  }, [])
  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo<CartValue>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.length ? sumPrices(items.map(itemPrice)) : 0,
      add,
      take,
      setQty,
      remove,
      clear,
      storeId,
      setStore,
    }),
    [items, add, take, setQty, remove, clear, storeId, setStore],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}