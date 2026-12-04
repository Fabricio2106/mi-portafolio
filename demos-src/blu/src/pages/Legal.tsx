import { Link, useLocation } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { BRAND } from '../data/brand.ts'
import { CLAIMS_PATH, LEGAL_PAGES } from '../data/legal.ts'

/** Documentos legales y libro de reclamaciones, todavía sin el contenido de BLU. No se inventan textos legales. */
export default function Legal() {
  const { pathname } = useLocation()
  const claims = pathname === CLAIMS_PATH
  const title = claims ? 'Libro de Reclamaciones' : (LEGAL_PAGES.find((p) => p.path === pathname)?.title ?? 'Información legal')

  return (
    <Container maxWidth="md" sx={{ py: { xs: 6, md: 9 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: '1.9rem', md: '2.6rem' }, mb: 3 }}>
        {title}
      </Typography>
      <Card sx={{ p: { xs: 3, md: 4 } }}>
        <Chip label="Por confirmar" color="secondary" sx={{ mb: 2 }} />
        <Typography sx={{ mb: 1 }}>
          {claims ? 'El libro de reclamaciones en línea todavía no está habilitado: desde esta página aún no se registran reclamos ni quejas.' : 'BLU está preparando este documento. Lo publicaremos aquí cuando esté listo.'}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Si tienes una consulta{claims ? ', un reclamo o una queja' : ''}, comunícate con nosotros.
        </Typography>
        <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
          <Button component="a" href={BRAND.whatsappOrders} target="_blank" rel="noreferrer" variant="contained">
            Escribir por WhatsApp
          </Button>
          <Button component="a" href={BRAND.phoneHref} variant="outlined">
            Llamar al {BRAND.phone}
          </Button>
        </Stack>
      </Card>
      <Box sx={{ mt: 3 }}>
        <Button component={Link} to="/">
          ← Volver al inicio
        </Button>
      </Box>
    </Container>
  )
}
