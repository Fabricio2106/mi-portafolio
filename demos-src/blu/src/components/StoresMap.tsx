import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Typography from '@mui/material/Typography'
import { STORES } from '../data/menu.ts'
import { mapsUrl } from '../lib/maps.ts'
import StoreMapFrame from './StoreMapFrame.tsx'

/** Sedes con un mapa: al tocar una sede, el mapa la muestra. */
export default function StoresMap() {
  const [selectedId, setSelectedId] = useState(STORES[0].id)
  const selected = STORES.find((s) => s.id === selectedId) ?? STORES[0]

  return (
    <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1.4fr' }, alignItems: 'stretch' }}>
      {/* En el móvil el mapa va arriba, para ver el cambio al tocar una sede. */}
      <Box sx={{ order: { xs: 2, md: 1 }, display: 'grid', gap: 1.5 }}>
        {STORES.map((s) => {
          const on = s.id === selected.id
          return (
            <Card key={s.id} sx={{ display: 'flex', alignItems: 'center', borderWidth: 2, borderColor: on ? 'primary.main' : undefined, bgcolor: on ? '#e8f1fa' : undefined, transition: 'background-color .15s, border-color .15s' }}>
              <CardActionArea onClick={() => setSelectedId(s.id)} aria-pressed={on} aria-label={`Ver ${s.name} en el mapa`} sx={{ flex: 1, minWidth: 0, alignSelf: 'stretch', p: 2 }}>
                <Typography variant="h3" sx={{ fontSize: '1.15rem' }}>
                  📍 {s.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {s.address}
                </Typography>
                {s.hours && (
                  <Typography variant="body2" color="text.secondary">
                    {s.hours}
                  </Typography>
                )}
              </CardActionArea>
              <Button component="a" href={mapsUrl(s.address)} target="_blank" rel="noreferrer" variant="outlined" size="small" sx={{ flex: 'none', mx: 1.5, bgcolor: '#fff' }}>
                Cómo llegar
              </Button>
            </Card>
          )
        })}
      </Box>

      <Card sx={{ order: { xs: 1, md: 2 }, display: 'grid' }}>
        <StoreMapFrame store={selected} sx={{ minHeight: { xs: 280, md: 380 } }} />
      </Card>
    </Box>
  )
}
