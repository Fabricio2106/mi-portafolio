import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { BRAND } from '../data/brand.ts'
import { STORES } from '../data/menu.ts'

// Reportajes: BLU debe entregar la lista (medio, título, fecha y enlace). Mientras tanto se muestra "Por confirmar".
type Press = { medium: string; title: string; date: string; url?: string }
const PRESS: Press[] = []

// Datos de la historia que BLU debe confirmar.
const HISTORY = [
  ['Año de inicio', 'Por confirmar'],
  ['Quién la fundó', 'Por confirmar'],
  ['Cómo nació la idea', 'Por confirmar'],
]

const grid = (min: string) => ({ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: `repeat(auto-fill, minmax(${min}, 1fr))` } })

function Head({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: 2, color: 'primary.main' }}>
        {eyebrow}
      </Typography>
      <Typography variant="h2" sx={{ fontSize: { xs: '1.9rem', md: '2.5rem' } }}>
        {title}
      </Typography>
    </Box>
  )
}

export default function About() {
  return (
    <>
      <Box sx={{ bgcolor: 'primary.main', color: '#fff', py: { xs: 6, md: 9 } }}>
        <Container maxWidth="lg">
          <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: 2, color: '#fbe3ea' }}>
            Nosotros
          </Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: '2.2rem', md: '3.2rem' }, mb: 2 }}>
            {BRAND.name}: <Box component="em" sx={{ color: '#fbe3ea' }}>{BRAND.tagline}</Box>
          </Typography>
          <Typography sx={{ maxWidth: 640, fontSize: '1.1rem' }}>{BRAND.description}</Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" component="section" sx={{ py: { xs: 6, md: 8 } }}>
        <Head eyebrow="Nuestra historia" title="Cómo nació BLU" />
        <Box sx={grid('240px')}>
          {HISTORY.map(([t, d]) => (
            <Card key={t} sx={{ p: 3 }}>
              <Typography sx={{ fontWeight: 700 }}>{t}</Typography>
              <Chip label={d} size="small" color="secondary" sx={{ mt: 1 }} />
            </Card>
          ))}
        </Box>
      </Container>

      <Box sx={{ bgcolor: '#e8f1fa', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg" component="section">
          <Head eyebrow="Lo que hacemos" title="Hecho a diario, con ingredientes locales" />
          <Box sx={grid('240px')}>
            {[
              ['Gelatos', 'a base de leche'],
              ['Sorbettos', 'a base de fruta'],
              ['Ingredientes locales', 'preparados a diario'],
            ].map(([t, d]) => (
              <Card key={t} sx={{ p: 3 }}>
                <Typography variant="h3" sx={{ fontSize: '1.25rem' }}>
                  {t}
                </Typography>
                <Typography color="text.secondary">{d}</Typography>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" component="section" sx={{ py: { xs: 6, md: 8 } }}>
        <Head eyebrow="Encuéntranos" title="Nuestras sedes" />
        <Box sx={grid('240px')}>
          {STORES.map((s) => (
            <Card key={s.id} sx={{ p: 3 }}>
              <Typography variant="h3" sx={{ fontSize: '1.25rem' }}>
                📍 {s.name}
              </Typography>
              <Typography color="text.secondary">{s.address}</Typography>
            </Card>
          ))}
        </Box>
      </Container>

      <Box sx={{ bgcolor: '#fbe3ea', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg" component="section">
          <Head eyebrow="En la prensa" title="Hablaron de nosotros" />
          {PRESS.length === 0 ? (
            <Card sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
              <Typography color="text.secondary">Reportajes y notas de prensa.</Typography>
              <Chip label="Por confirmar" color="secondary" />
            </Card>
          ) : (
            <Box sx={grid('280px')}>
              {PRESS.map((p) => (
                <Card key={p.title} sx={{ p: 3 }}>
                  <Typography variant="overline" sx={{ fontWeight: 700 }}>
                    {p.medium} · {p.date}
                  </Typography>
                  <Typography variant="h3" sx={{ fontSize: '1.15rem', mb: 1 }}>
                    {p.title}
                  </Typography>
                  {p.url && (
                    <Button href={p.url} target="_blank" rel="noopener noreferrer" size="small">
                      Leer la nota
                    </Button>
                  )}
                </Card>
              ))}
            </Box>
          )}
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 }, textAlign: 'center' }}>
        <Typography variant="h2" sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' }, mb: 2 }}>
          ¿Se te antojó?
        </Typography>
        <Button component={Link} to="/pedir" variant="contained" size="large">
          Pedir helado
        </Button>
      </Container>
    </>
  )
}
