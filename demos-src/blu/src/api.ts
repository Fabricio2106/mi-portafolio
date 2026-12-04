import { atender, ErrorHttp } from './demo/servidor.ts'

export const TOKEN_KEY = 'blu_token'

/** Token de sesion guardado, si lo hay (puede ser null o estar vencido). */
export function getToken(): string | undefined {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? undefined
  } catch {
    return undefined
  }
}

export class ApiError extends Error {
  /** Codigo HTTP de la respuesta, si la hubo (401 = sin sesion o sesion vencida). */
  status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  const method = options.method ?? (options.body ? 'POST' : 'GET')
  try {
    return await atender<T>(method, path, options.body, options.token)
  } catch (e) {
    if (e instanceof ErrorHttp) throw new ApiError(e.message, e.status)
    throw new ApiError('Ocurrió un error')
  }
}
