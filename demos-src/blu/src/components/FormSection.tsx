import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import InputAdornment from '@mui/material/InputAdornment'
import Typography from '@mui/material/Typography'

/** Seccion de un formulario: titulo con icono y sus campos debajo (en dos columnas si `columns` es 2). */
export function FormSection({ icon, title, columns = 2, children }: { icon: ReactNode; title: string; columns?: 1 | 2; children: ReactNode }) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, color: 'primary.main' }}>
        <Box sx={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#e8f1fa' }}>{icon}</Box>
        <Typography sx={{ fontWeight: 700, color: '#1f4a78' }}>{title}</Typography>
      </Box>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: columns === 2 ? '1fr 1fr' : '1fr' } }}>{children}</Box>
    </Box>
  )
}

/** Icono al inicio de un campo de texto: `slotProps={{ input: adorn(<Icono />) }}`. */
export const adorn = (icon: ReactNode) => ({ startAdornment: <InputAdornment position="start">{icon}</InputAdornment> })
