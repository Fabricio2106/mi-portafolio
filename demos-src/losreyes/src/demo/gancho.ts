// Gancho para el visor del portafolio: inicia sesión con una cuenta de prueba (sin escribir la clave) o reinicia la demo.
import { useAuthStore } from '@store/auth.store'
import { queryClient } from '@app/providers/AppProviders'
import { entrarSin } from './servidor'

;(globalThis as Record<string, unknown>).__demo = {
  nombre: 'losreyes',
  entrar: (correo: string) => {
    const sesion = entrarSin(correo)
    if (!sesion) return false
    queryClient.clear()
    useAuthStore.getState().setAuth(sesion)
    return true
  },
  restaurar: () => location.reload(),
}
