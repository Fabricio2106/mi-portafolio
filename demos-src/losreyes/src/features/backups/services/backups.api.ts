// features/backups/services/backups.api.ts
import apiClient from '@api/client/axios.client'
import { API } from '@api/endpoints'
import type { ApiResponse, Backup, BackupSettings, RestoreResult } from '@interfaces/api.types'

export const backupsApi = {
  list: async () => {
    const { data } = await apiClient.get<ApiResponse<Backup[]>>(API.backups.base)
    return data.data
  },
  create: async () => {
    // Copiar la base puede tardar más que una petición normal
    const { data } = await apiClient.post<ApiResponse<Backup>>(API.backups.base, null, { timeout: 5 * 60 * 1000 })
    return data.data
  },
  restore: async (fileName: string) => {
    const { data } = await apiClient.post<ApiResponse<RestoreResult>>(
      API.backups.restore(fileName), null, { timeout: 15 * 60 * 1000 })
    return data.data
  },
  getSettings: async () => {
    const { data } = await apiClient.get<ApiResponse<BackupSettings>>(API.backups.settings)
    return data.data
  },
  saveSettings: async (body: { enabled: boolean; time: string }) => {
    const { data } = await apiClient.put<ApiResponse<BackupSettings>>(API.backups.settings, body)
    return data.data
  },
}
