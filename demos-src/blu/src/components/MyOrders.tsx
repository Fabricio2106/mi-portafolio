import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined'
import { QRCodeSVG } from 'qrcode.react'
import { api, getToken } from '../api.ts'
import { formatPrice } from '../lib/format.ts'
import { mapsUrl } from '../lib/maps.ts'
import { findStore } from '../lib/stores.ts'
import { useNotify } from './Notifier.tsx'
import type { PlacedOrder } from './PickupForm.tsx'

type MyOrder = PlacedOrder & { createdAt: string }

const STATUS: Record<string, { label: string; color: 'default' | 'primary' | 'success' | 'secondary' }> = {
  pendiente: { label: 'Pendiente', color: 'secondary' },
  confirmado: { label: 'Confirmado', color: 'primary' },
  listo: { label: 'Listo para recoger', color: 'success' },
  entregado: { label: 'Entregado', color: 'default' },
  cancelado: { label: 'Cancelado', color: 'default' },
}

const dateText = (iso: string) => new Date(iso).toLocaleString('es-PE', { dateStyle: 'long', timeStyle: 'short' })

/** Pedidos de la cuenta, del más reciente al más antiguo. Cada uno puede volver a mostrar su código y QR. */
export default function MyOrders() {
  const notify = useNotify()
  const [orders, setOrders] = useState<MyOrder[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)

  const load = useCallback(() => {
    setFailed(false)
    api<MyOrder[]>('/orders/mine', { token: getToken() })
      .then(setOrders)
      .catch(() => setFailed(true))
  }, [])

  useEffect(load, [load])

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      notify.success('Ya puedes pegarlo o dictarlo en la sede.', 'Código copiado')
    } catch {
      notify.error('No pudimos copiarlo. Anótalo o toma una captura.', 'No se copió')
    }
  }

  if (failed) {
    return (
      <Card role="alert" sx={{ p: 4, textAlign: 'center' }}>
        <Typography sx={{ mb: 2 }}>No pudimos cargar tus pedidos.</Typography>
        <Button variant="contained" onClick={load}>
          Reintentar
        </Button>
      </Card>
    )
  }
  if (!orders) {
    return (
      <Box role="status" sx={{ display: 'grid', justifyItems: 'center', gap: 2, py: 6 }}>
        <CircularProgress />
        <Typography color="text.secondary">Cargando tus pedidos…</Typography>
      </Box>
    )
  }
  if (orders.length === 0) {
    return (
      <Card sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Todavía no tienes pedidos
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Cuando pidas tu primer pote aparecerá aquí.
        </Typography>
        <Button component={Link} to="/pedir" variant="contained">
          Pedir helado
        </Button>
      </Card>
    )
  }

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {orders.map((o) => {
        const store = findStore(o.storeId)
        const status = STATUS[o.status] ?? { label: o.status, color: 'default' as const }
        const open = openId === o.id
        return (
          <Card key={o.id} sx={{ p: { xs: 2, md: 3 } }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
              <Box>
                <Typography sx={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: '1.25rem', color: '#1f4a78' }}>{o.code}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {dateText(o.createdAt)} · {o.mode === 'delivery' ? 'Delivery' : `Recojo en ${store?.name ?? 'tienda'}`}
                </Typography>
              </Box>
              <Chip label={status.label} color={status.color} size="small" />
            </Box>

            <Box component="ul" sx={{ m: 0, my: 1.5, p: 0, listStyle: 'none', display: 'grid', gap: 0.75 }}>
              {o.items.map((i) => (
                <Box component="li" key={i.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <Typography variant="body2">
                    <strong>
                      {i.qty} × {i.presentationName}
                    </strong>{' '}
                    · {i.flavors.join(', ')}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                    {formatPrice(i.lineTotal)}
                  </Typography>
                </Box>
              ))}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', borderTop: 1, borderColor: 'divider', pt: 1.5 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '1.15rem' }}>Total: {formatPrice(o.total)}</Typography>
              <Button onClick={() => setOpenId(open ? null : o.id)} aria-expanded={open} endIcon={<ExpandMoreIcon sx={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />}>
                {open ? 'Ocultar código' : 'Ver código y QR'}
              </Button>
            </Box>

            <Collapse in={open} unmountOnExit>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 3, mt: 2, p: 2, borderRadius: '16px', bgcolor: '#e8f1fa' }}>
                <Box sx={{ p: 1.5, bgcolor: '#fff', borderRadius: '12px', lineHeight: 0 }}>
                  <QRCodeSVG value={o.code} size={140} fgColor="#1f4a78" title={`Código QR del pedido ${o.code}`} />
                </Box>
                <Box sx={{ display: 'grid', gap: 1, justifyItems: 'center' }}>
                  <Typography sx={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: '1.6rem', color: '#1f4a78' }}>{o.code}</Typography>
                  <Button size="small" variant="outlined" startIcon={<ContentCopyOutlinedIcon />} onClick={() => copy(o.code)}>
                    Copiar código
                  </Button>
                  {store && (
                    <Button component="a" href={mapsUrl(store.address)} target="_blank" rel="noreferrer" size="small" startIcon={<NearMeOutlinedIcon />}>
                      Cómo llegar
                    </Button>
                  )}
                </Box>
              </Box>
            </Collapse>
          </Card>
        )
      })}
    </Box>
  )
}
