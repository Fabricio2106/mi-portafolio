export type GuestInput = { full_name: string; age: string; phone: string }

export function validateGuest(v: GuestInput): Partial<Record<keyof GuestInput, string>> {
  const e: Partial<Record<keyof GuestInput, string>> = {}
  if (v.full_name.trim().length < 3) e.full_name = 'Escribe tu nombre completo'
  const age = Number(v.age)
  if (!v.age || !Number.isInteger(age) || age < 0 || age > 120) e.age = 'Edad no válida'
  // El celular es opcional, pero si se escribe debe tener 9 dígitos
  if (v.phone && !/^\d{9}$/.test(v.phone)) e.phone = 'El celular debe tener 9 dígitos'
  return e
}
