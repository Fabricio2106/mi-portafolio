/** Filtros para lo que el cliente escribe: se aplican mientras teclea, para que no entren caracteres que no corresponden. */

/** Nombres y apellidos: solo letras (con tildes y ñ), espacios, apostrofe, punto y guion. Sin numeros. */
export function onlyLetters(value: string): string {
  return value.replace(/[^\p{L}\s'’.-]/gu, '').replace(/^[\s'’.-]+/, '').replace(/\s{2,}/g, ' ')
}

/** Celular de Peru: solo numeros, empieza con 9 y llega hasta 9 digitos. Si se pega con +51, se quita. */
export function onlyPhone(value: string): string {
  let digits = value.replace(/\D/g, '')
  if (digits.length > 9 && digits.startsWith('51')) digits = digits.slice(2)
  return digits.replace(/^[^9]+/, '').slice(0, 9)
}

/** Misma regla que valida el servidor para el celular. */
export const PHONE_PATTERN = /^9\d{8}$/

/** Misma regla que valida el servidor para nombres. */
export const NAME_PATTERN = /^\p{L}[\p{L}\s'’.-]*$/u
