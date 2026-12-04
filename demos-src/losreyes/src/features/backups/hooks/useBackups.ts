// features/backups/hooks/useBackups.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { backupsApi } from '@features/backups/services/backups.api'
import { useAuthStore } from '@store/auth.store'

const LIST = ['backups', 'list'] as const
const SETTINGS = ['backups', 'settings'] as const

type ApiError = { response?: { data?: { message?: string; errors?: string[] } } }
const message = (e: ApiError, fallback: string) =>
  e?.response?.data?.errors?.[0] ?? e?.response?.data?.message ?? fallback

// Se refrescan cada minuto: el respaldo automático aparece sin recargar la página
export function useBackups() {
  return useQuery({ queryKey: LIST, queryFn: backupsApi.list, staleTime: 0, refetchInterval: 60_000 })
}

export function useBackupSettings() {
  return useQuery({ queryKey: SETTINGS, queryFn: backupsApi.getSettings, staleTime: 0, refetchInterval: 60_000 })
}

export function useCreateBackup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: backupsApi.create,
    onSuccess: (backup) => {
      qc.invalidateQueries({ queryKey: LIST })
      toast.success(`Respaldo generado: ${backup.fileName}`)
    },
  })
}

// Al terminar, las sesiones quedan cerradas: se vuelve a iniciar sesión
export function useRestoreBackup() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const clearAuth = useAuthStore(s => s.clearAuth)
  return useMutation({
    mutationFn: backupsApi.restore,
    onSuccess: () => {
      clearAuth()
      qc.clear()
      navigate('/login', { replace: true })
      toast.success('Base de datos restaurada. Inicia sesión de nuevo', { duration: 10000 })
    },
  })
}

export function useSaveBackupSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: backupsApi.saveSettings,
    onSuccess: (settings) => {
      qc.setQueryData(SETTINGS, settings)
      toast.success(settings.enabled
        ? `Respaldo automático activado: todos los días a las ${settings.time}`
        : 'Respaldo automático desactivado')
    },
    onError: (e: ApiError) => toast.error(message(e, 'No se pudo guardar la configuración')),
  })
}

export { message as backupErrorMessage }
