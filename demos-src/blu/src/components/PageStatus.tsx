import { Component, type ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'

const center = { minHeight: '70vh', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 2, px: 3, textAlign: 'center' } as const

/** Mientras se descarga una página. */
export function PageLoading() {
  return (
    <Box role="status" sx={center}>
      <CircularProgress />
      <Typography color="text.secondary">Cargando…</Typography>
    </Box>
  )
}

/** Si una página no se pudo mostrar, ofrece recargar en vez de dejar la pantalla en blanco. */
export class PageErrorBoundary extends Component<{ path: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  // Al cambiar de página se vuelve a intentar.
  componentDidUpdate(previous: { path: string }) {
    if (this.state.failed && previous.path !== this.props.path) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <Box role="alert" sx={center}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          No pudimos cargar esta página
        </Typography>
        <Typography color="text.secondary">Revisa tu conexión y vuelve a intentarlo.</Typography>
        <Button variant="contained" onClick={() => window.location.reload()}>
          Recargar
        </Button>
      </Box>
    )
  }
}
