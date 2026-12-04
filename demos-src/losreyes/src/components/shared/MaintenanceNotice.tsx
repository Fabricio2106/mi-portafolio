// components/shared/MaintenanceNotice.tsx
// Aviso de mantenimiento (PB26): mientras se restaura la base de datos el
// servidor responde 503 a todo. Se bloquea la pantalla y se pregunta cada pocos
// segundos hasta que termine.
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import apiClient from '@api/client/axios.client'
import { API } from '@api/endpoints'

const CHECK_EVERY_MS = 3000

type MaintenanceError = { response?: { status?: number; data?: { message?: string } } }

const isMaintenanceError = (error: MaintenanceError) =>
  error?.response?.status === 503 && !!error.response.data?.message?.includes('mantenimiento')

export function MaintenanceNotice() {
  const [active, setActive] = useState(false)
  const queryClient = useQueryClient()

  // Cualquier petición rechazada por mantenimiento muestra el aviso
  useEffect(() => {
    const id = apiClient.interceptors.response.use(undefined, error => {
      if (isMaintenanceError(error)) setActive(true)
      return Promise.reject(error)
    })
    return () => apiClient.interceptors.response.eject(id)
  }, [])

  useEffect(() => {
    if (!active) return
    const timer = setInterval(async () => {
      try {
        const { data } = await apiClient.get(API.system.status)
        if (!data.data.maintenance) {
          setActive(false)
          queryClient.invalidateQueries()   // los datos pudieron cambiar por completo
        }
      } catch {
        // el servidor aún no responde: se vuelve a preguntar
      }
    }, CHECK_EVERY_MS)
    return () => clearInterval(timer)
  }, [active, queryClient])

  if (!active) return null

  return (
    <div role="alertdialog" aria-modal="true" aria-labelledby="maintenance-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ background: 'var(--overlay)' }}>
      <div className="card max-w-sm w-full p-6 text-center">
        <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-[var(--accent)]" />
        <h2 id="maintenance-title" className="text-lg font-bold text-[var(--text-primary)]">
          Sistema en mantenimiento
        </h2>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Se está restaurando la base de datos y no se pueden registrar operaciones.
          Esta ventana se cerrará sola al terminar.
        </p>
      </div>
    </div>
  )
}
