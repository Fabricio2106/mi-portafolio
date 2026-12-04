import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL ?? 'http://localhost',
  import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'missing',
)

// Correos con acceso de administrador (deben coincidir con is_admin() en supabase/schema.sql)
export const ADMIN_EMAILS = ['admin@demo.test']
export const isAdminEmail = (email?: string | null) => !!email && ADMIN_EMAILS.includes(email.trim().toLowerCase())

export type EventRow = {
  id: string
  name: string
  event_date: string | null
  place: string | null
  active: boolean
  birthday_age: number | null
  district: string | null
}

export type GuestRow = {
  id: string
  full_name: string
  age: number
  phone: string | null
  dni: string | null
  created_at: string
}

// Lugar completo para mostrar: "Dirección, Distrito"
export const placeLabel = (e: { place: string | null; district: string | null }) =>
  [e.place, e.district].filter((x) => x && x.trim()).join(', ')
