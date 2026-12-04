import { useState } from 'react'
import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close'
import { flavorImage, flavorInfo } from '../data/flavors.ts'
import { PRESENTATIONS } from '../data/menu.ts'
import { formatPrice } from '../lib/format.ts'
import { tiltStyle } from './vuesax/tiltStyle.ts'
import { VsCardTilt3D } from './vuesax/VsCardTilt3D.tsx'

type Kind = 'sorbete' | 'gelato'

const KIND_LABEL: Record<Kind, string> = { sorbete: 'Sorbetto · a base de fruta', gelato: 'Gelato · a base de leche' }
const KIND_BG: Record<Kind, string> = { sorbete: '#fbe3ea', gelato: '#e8f1fa' }

/** Cuadricula de sabores con foto. Al tocar una tarjeta se abre su detalle. */
export default function FlavorGallery({ names, kind }: { names: string[]; kind: Kind }) {
  const [selected, setSelected] = useState<string | null>(null)
  const info = selected ? flavorInfo(selected) : undefined
  const src = selected ? flavorImage(selected) : undefined

  return (
    <>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' } }}>
        {names.map((name) => {
          const img = flavorImage(name)
          return (
            <VsCardTilt3D key={name} title="" radius="rounded" interactive={false} style={tiltStyle('24px')}>
            <Card
              sx={{
                height: '100%',
                border: 0,
                borderRadius: '24px',
                bgcolor: KIND_BG[kind],
                '&:hover .flavor-ring img': { transform: 'scale(1.1)' },
                '&:hover .flavor-btn': { bgcolor: 'primary.dark' },
              }}
            >
              <CardActionArea
                onClick={() => setSelected(name)}
                aria-label={`Ver detalle de ${name}`}
                sx={{ height: '100%', px: 1.5, pt: 2.5, pb: 2.2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
              >
                <Box
                  className="flavor-ring"
                  sx={{
                    width: '74%',
                    aspectRatio: '1',
                    mb: 1.8,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '5px solid #fff',
                    bgcolor: '#fff',
                    boxShadow: '0 10px 22px -8px rgba(31,74,120,.45)',
                  }}
                >
                  {img && (
                    <Box
                      component="img"
                      src={img}
                      alt={`Helado de ${name}`}
                      loading="lazy"
                      sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .45s ease' }}
                    />
                  )}
                </Box>
                <Typography sx={{ fontFamily: '"Fraunces", serif', fontWeight: 700, fontSize: '1.3rem', lineHeight: 1.15 }}>{name}</Typography>
                <Chip
                  label={kind === 'sorbete' ? 'Sorbetto' : 'Gelato'}
                  size="small"
                  sx={{ mt: 1, mb: 1.6, bgcolor: '#fff', color: 'secondary.contrastText', fontSize: '0.72rem', '& .MuiChip-label': { color: '#1f4a78' } }}
                />
                <Box
                  className="flavor-btn"
                  sx={{ bgcolor: 'primary.main', color: '#fff', fontWeight: 700, fontSize: '0.85rem', borderRadius: 999, px: 2.2, py: 0.9, transition: 'background-color .2s' }}
                >
                  Ver detalle
                </Box>
              </CardActionArea>
            </Card>
            </VsCardTilt3D>
          )
        })}
      </Box>

      <Dialog open={selected !== null} onClose={() => setSelected(null)} fullWidth maxWidth="md" scroll="body">
        {selected && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            <Box sx={{ position: 'relative', bgcolor: KIND_BG[kind], minHeight: { xs: 260, md: 440 }, aspectRatio: { xs: '1', md: 'auto' } }}>
              {src ? (
                <Box component="img" src={src} alt={`Helado de ${selected}`} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Typography color="text.secondary" sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontStyle: 'italic' }}>
                  Foto por confirmar
                </Typography>
              )}
              <IconButton
                aria-label="Cerrar"
                onClick={() => setSelected(null)}
                sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(255,255,255,.9)', '&:hover': { bgcolor: '#fff' } }}
              >
                <CloseIcon />
              </IconButton>
            </Box>
            <Box sx={{ p: { xs: 3, md: 4 }, display: 'flex', flexDirection: 'column' }}>
              <Chip label={KIND_LABEL[kind]} size="small" color={kind === 'sorbete' ? 'secondary' : 'primary'} sx={{ mb: 1.5, alignSelf: 'flex-start' }} />
              <Typography variant="h3" sx={{ fontSize: '2rem' }}>
                {selected}
              </Typography>
              {info && (
                <Typography color="text.secondary" sx={{ mb: 1.5 }}>
                  {info.fullName}
                </Typography>
              )}
              {info?.description ? (
                <Typography>{info.description}</Typography>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', mt: info ? 0 : 1.5 }}>
                  Descripción por confirmar con BLU.
                </Typography>
              )}
              <Typography variant="subtitle2" sx={{ mt: 3, mb: 1, fontWeight: 700 }}>
                Disponible en
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 3 }}>
                {PRESENTATIONS.map((p) => (
                  <Chip
                    key={p.id}
                    component={Link}
                    to={`/pedir?p=${p.id}`}
                    clickable
                    variant="outlined"
                    color="primary"
                    label={`${p.name.replace('Pote ', '')[0].toUpperCase()}${p.name.replace('Pote ', '').slice(1)} · ${formatPrice(p.price)}`}
                  />
                ))}
              </Stack>
              <Stack direction="row" spacing={1.5} sx={{ mt: 'auto', justifyContent: 'flex-end' }}>
                <Button onClick={() => setSelected(null)}>Cerrar</Button>
                <Button component={Link} to="/pedir" variant="contained">
                  Pedir mi pote
                </Button>
              </Stack>
            </Box>
          </Box>
        )}
      </Dialog>
    </>
  )
}