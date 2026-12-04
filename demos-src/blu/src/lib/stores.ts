import { GELATOS, SORBETES } from '../data/flavors.ts'
import { STORE_FLAVORS, STORES } from '../data/menu.ts'

const ALL_FLAVORS = [...SORBETES, ...GELATOS]

export const findStore = (storeId: string | null | undefined) => STORES.find((s) => s.id === storeId)

/** Sabores que se pueden pedir en una sede. Una sede sin lista propia tiene todos. */
export const storeFlavors = (storeId: string | null | undefined): string[] => (storeId && STORE_FLAVORS[storeId]) || ALL_FLAVORS

/** De los sabores elegidos, los que esa sede no tiene. */
export const missingFlavors = (storeId: string | null | undefined, flavors: string[]) => {
  const available = storeFlavors(storeId)
  return flavors.filter((f) => !available.includes(f))
}

/** true si la sede trabaja con una lista propia, que BLU todavía debe confirmar. */
export const flavorListToConfirm = (storeId: string) => Boolean(STORE_FLAVORS[storeId])
