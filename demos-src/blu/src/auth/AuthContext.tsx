import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, getToken, TOKEN_KEY } from '../api.ts'
import { entrarSin, reiniciar } from '../demo/servidor.ts'

export type User = { id: string; name: string; lastName: string | null; email: string; phone: string | null; emailVerified: boolean }

/** Datos que muestra el perfil. */
export type Profile = { name: string; lastName: string | null; email: string; phone: string | null; dniMasked: string | null; birthDate: string | null }

/** Datos para crear una cuenta. */
export type RegisterData = {
  name: string
  lastName: string
  dni: string
  phone: string
  birthDate: string
  email: string
  password: string
}
type Session = { accessToken: string; user: User }

type AuthValue = {
  user: User | null
  /** false mientras se valida el token guardado al abrir el sitio. */
  ready: boolean
  login: (email: string, password: string) => Promise<User>
  register: (data: RegisterData) => Promise<User>
  /** Confirma el correo con el codigo de 6 digitos. */
  verifyEmail: (code: string) => Promise<void>
  resendCode: () => Promise<void>
  updateProfile: (data: { name: string; lastName: string; phone: string }) => Promise<void>
  changePassword: (currentPassword: string, password: string) => Promise<void>
  logout: () => void
}

const KEY = TOKEN_KEY
const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(() => !getToken())

  // Al abrir el sitio, si hay un token guardado se valida con el backend.
  useEffect(() => {
    const token = localStorage.getItem(KEY)
    if (!token) return
    api<User>('/auth/me', { token })
      .then(setUser)
      .catch(() => localStorage.removeItem(KEY))
      .finally(() => setReady(true))
  }, [])

  const start = useCallback((s: Session) => {
    localStorage.setItem(KEY, s.accessToken)
    setUser(s.user)
    setReady(true)
    return s.user
  }, [])

  // Demo: el visor del portafolio puede iniciar sesión con una cuenta de prueba o reiniciar los datos.
  useEffect(() => {
    ;(globalThis as Record<string, unknown>).__demo = {
      nombre: 'blu',
      entrar: (correo: string) => {
        const s = entrarSin(correo)
        if (!s) return false
        start(s)
        return true
      },
      restaurar: () => {
        reiniciar()
        location.reload()
      },
    }
  }, [start])

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      login: async (email, password) => start(await api<Session>('/auth/login', { body: { email, password } })),
      register: async (data) => start(await api<Session>('/auth/register', { body: data })),
      verifyEmail: async (code) => setUser(await api<User>('/auth/verify-email', { token: getToken(), body: { code } })),
      resendCode: async () => {
        await api('/auth/resend-code', { token: getToken(), method: 'POST', body: {} })
      },
      updateProfile: async (data) => setUser(await api<User>('/auth/profile', { token: getToken(), method: 'PATCH', body: data })),
      changePassword: async (currentPassword, password) => {
        await api('/auth/change-password', { token: getToken(), body: { currentPassword, password } })
      },
      logout: () => {
        localStorage.removeItem(KEY)
        setUser(null)
      },
    }),
    [user, ready, start],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function returnTo(search: URLSearchParams): string {
  // Direccion a la que volver tras iniciar sesion (?volver=/pedir). Solo rutas internas.
  const to = search.get('volver') ?? '/'
  return to.startsWith('/') && !to.startsWith('//') ? to : '/'
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}