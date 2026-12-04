export function formatPrice(value: number | null): string {
  return value === null ? 'Por confirmar' : `S/ ${value.toFixed(2)}`
}

export function flavorsLabel(max: number): string {
  return max === 1 ? '1 sabor' : `hasta ${max} sabores`
}

/** Suma los montos; si alguno esta por confirmar, el total tambien. */
export function sumPrices(values: (number | null)[]): number | null {
  let total = 0
  for (const v of values) {
    if (v === null) return null
    total += v
  }
  return total
}