import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Snackbar from '@mui/material/Snackbar'
import Typography from '@mui/material/Typography'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import CloseIcon from '@mui/icons-material/Close'
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'

type Severity = 'error' | 'warning' | 'success' | 'info'

export type NotifyOptions = {
  message: string
  /** Frase corta en negrita arriba del mensaje. */
  title?: string
  severity?: Severity
  /** Milisegundos que se queda en pantalla (por defecto 5000; los de éxito, 2500). */
  duration?: number
}

// Colores por tipo de aviso: fondo tenue, borde y circulo del icono con el color pleno para que se note.
const LOOK: Record<Severity, { main: string; soft: string; dark: string; icon: ReactNode }> = {
  error: { main: '#d24b4b', soft: '#fdecec', dark: '#7a1f1f', icon: <ErrorOutlinedIcon /> },
  warning: { main: '#e8850f', soft: '#fff1dc', dark: '#7a4300', icon: <WarningAmberIcon /> },
  success: { main: '#2f9461', soft: '#e3f5eb', dark: '#14532d', icon: <CheckCircleOutlinedIcon /> },
  info: { main: '#4a8ac8', soft: '#e3eefa', dark: '#1f4a78', icon: <InfoOutlinedIcon /> },
}

const DEFAULT_DURATION = 5000
// Un aviso de éxito solo confirma: se lee rápido y se va antes que uno de error.
const SUCCESS_DURATION = 2500

type Notify = ((options: NotifyOptions | string) => void) & {
  error: (message: string, title?: string) => void
  warning: (message: string, title?: string) => void
  success: (message: string, title?: string) => void
  info: (message: string, title?: string) => void
}

const NotifyContext = createContext<Notify | null>(null)

/**
 * Avisos de la web. Se monta una sola vez (main.tsx) y se usa desde cualquier pantalla con `useNotify()`:
 *
 *   const notify = useNotify()
 *   notify.error('No pudimos enviar tu pedido', 'Algo salió mal')
 *   notify({ title: 'Listo', message: 'Guardado', severity: 'success' })
 */
export function NotifyProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<(NotifyOptions & { key: number }) | null>(null)
  const [open, setOpen] = useState(false)

  const show = useCallback((options: NotifyOptions | string) => {
    const opts = typeof options === 'string' ? { message: options } : options
    setCurrent({ ...opts, key: Date.now() })
    setOpen(true)
  }, [])

  const notify = useMemo<Notify>(() => {
    const fn = ((options: NotifyOptions | string) => show(options)) as Notify
    const by = (severity: Severity) => (message: string, title?: string) => show({ message, title, severity })
    fn.error = by('error')
    fn.warning = by('warning')
    fn.success = by('success')
    fn.info = by('info')
    return fn
  }, [show])

  const look = LOOK[current?.severity ?? 'info']
  const duration = current?.duration ?? (current?.severity === 'success' ? SUCCESS_DURATION : DEFAULT_DURATION)

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <Snackbar
        key={current?.key}
        open={open}
        autoHideDuration={duration}
        onClose={(_, reason) => reason !== 'clickaway' && setOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ top: { xs: 72, md: 88 } }}
      >
        <Box
          role="alert"
          aria-live="assertive"
          sx={{
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 1.75,
            width: { xs: 'calc(100vw - 32px)', sm: 460 },
            p: 2,
            pr: 1.25,
            bgcolor: look.soft,
            borderRadius: 3,
            border: `2px solid ${look.main}`,
            boxShadow: '0 18px 44px -10px rgba(31,74,120,.5), 0 0 0 6px rgba(255,255,255,.65)',
            '@keyframes notifyShrink': { from: { transform: 'scaleX(1)' }, to: { transform: 'scaleX(0)' } },
            '&:hover .notify-bar': { animationPlayState: 'paused' },
          }}
        >
          <Box sx={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: look.main, color: '#fff', '& svg': { fontSize: 26 } }}>
            {look.icon}
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, py: 0.25 }}>
            {current?.title && (
              <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.25, color: look.dark }}>{current.title}</Typography>
            )}
            <Typography sx={{ color: '#333', mt: current?.title ? 0.25 : 0 }}>{current?.message}</Typography>
          </Box>
          <IconButton aria-label="Cerrar aviso" size="small" onClick={() => setOpen(false)} sx={{ color: look.dark }}>
            <CloseIcon fontSize="small" />
          </IconButton>
          {/* Barra que se va vaciando para mostrar cuanto falta para que desaparezca. */}
          <Box
            className="notify-bar"
            sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 4, bgcolor: look.main, transformOrigin: 'left', animation: `notifyShrink ${duration}ms linear forwards` }}
          />
        </Box>
      </Snackbar>
    </NotifyContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotify() {
  const ctx = useContext(NotifyContext)
  if (!ctx) throw new Error('useNotify debe usarse dentro de NotifyProvider')
  return ctx
}
