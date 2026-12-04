import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import { flavorColor } from '../data/flavors.ts'
import { STORES } from '../data/menu.ts'
import { findStore, flavorListToConfirm, storeFlavors } from '../lib/stores.ts'
import StoreMapFrame from './StoreMapFrame.tsx'

/** Primer paso del pedido: elegir la sede donde se recoge, porque de ella dependen los sabores. */
export default function StoreStep({ selectedId, onSelect, onNext, showNext }: { selectedId: string | null; onSelect: (id: string) => void; onNext: () => void; showNext: boolean }) {
  const selected = findStore(selectedId)

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
        ¿En qué sede recoges tu pedido?
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2.5 }}>
        Elige primero tu sede: cada una tiene sus propios sabores.
      </Typography>

      <Box role="radiogroup" aria-label="Sede de recojo" sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        {STORES.map((s) => {
          const on = s.id === selectedId
          const own = flavorListToConfirm(s.id)
          const total = storeFlavors(s.id).length
          return (
            <Card key={s.id} sx={{ position: 'relative', borderWidth: 2, borderColor: on ? 'primary.main' : undefined, bgcolor: on ? '#e8f1fa' : undefined, transition: 'background-color .15s, border-color .15s' }}>
              <CardActionArea role="radio" aria-checked={on} onClick={() => onSelect(s.id)} sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', gap: 1.5 }}>
                <Box sx={{ flex: 'none', width: 40, height: 40, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: on ? 'primary.main' : '#e8f1fa', color: on ? '#fff' : 'primary.main' }}>
                  <StorefrontOutlinedIcon fontSize="small" />
                </Box>
                <Box sx={{ minWidth: 0, pr: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                    <Typography sx={{ fontWeight: 700, lineHeight: 1.25 }}>{s.name}</Typography>
                    {s.main && <Chip label="Sede principal" size="small" color="secondary" />}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'flex-start', color: 'text.secondary' }}>
                    <LocationOnOutlinedIcon sx={{ fontSize: 16, mt: '2px' }} />
                    <Typography variant="body2">{s.address}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.75, alignItems: 'center', color: 'text.secondary', mt: 0.25 }}>
                    <AccessTimeIcon sx={{ fontSize: 16 }} />
                    <Typography variant="body2">{s.hours ?? 'Horario por confirmar'}</Typography>
                  </Box>
                  <Typography variant="body2" sx={{ mt: 1, fontWeight: 700, color: 'primary.main' }}>
                    {own ? `${total} sabores · por confirmar` : `Todos los sabores (${total})`}
                  </Typography>
                </Box>
                {on && <CheckCircleIcon color="primary" sx={{ position: 'absolute', top: 10, right: 10 }} />}
              </CardActionArea>
            </Card>
          )
        })}
      </Box>

      {selected && (
        <Card sx={{ mt: 2.5 }}>
          <Box sx={{ p: { xs: 2, md: 2.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
              <Typography sx={{ fontWeight: 700 }}>Sabores en {selected.name}</Typography>
              {flavorListToConfirm(selected.id) && <Chip label="Sabores por confirmar" size="small" color="secondary" />}
            </Box>
            <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
              {storeFlavors(selected.id).map((name) => (
                <Chip
                  key={name}
                  label={name}
                  variant="outlined"
                  icon={<Box component="span" sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: flavorColor(name), border: '1px solid rgba(0,0,0,.15)', ml: '10px !important' }} />}
                />
              ))}
            </Stack>
          </Box>
          <StoreMapFrame store={selected} sx={{ height: { xs: 200, md: 240 }, borderTop: '1px solid #cfe0f1' }} />
        </Card>
      )}

      {/* En el móvil el botón va en la barra fija de abajo. */}
      {showNext && (
        <Stack direction="row" sx={{ justifyContent: 'flex-end', mt: 3 }}>
          <Button variant="contained" size="large" disabled={!selected} onClick={onNext}>
            Siguiente
          </Button>
        </Stack>
      )}
    </Box>
  )
}
