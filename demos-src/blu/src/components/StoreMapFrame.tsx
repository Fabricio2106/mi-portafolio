import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import type { SxProps, Theme } from '@mui/material/styles'
import type { Store } from '../data/menu.ts'
import { mapEmbedUrl } from '../lib/maps.ts'

/** Mapa de una sede. `sx` define el tamaño del recuadro. */
export default function StoreMapFrame({ store, sx }: { store: Store; sx?: SxProps<Theme> }) {
  return (
    <Box sx={[{ position: 'relative', overflow: 'hidden' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box
        component="iframe"
        key={store.id}
        src={mapEmbedUrl(store.mapQuery)}
        title={`Mapa de la sede ${store.name}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
      />
      {store.mapToConfirm && (
        <Chip label="Zona aproximada · punto exacto por confirmar" color="secondary" sx={{ position: 'absolute', top: 12, right: 12, maxWidth: 'calc(100% - 24px)', boxShadow: 2 }} />
      )}
    </Box>
  )
}
