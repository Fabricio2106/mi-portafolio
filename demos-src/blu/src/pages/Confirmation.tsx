import { useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import QrCode2Icon from '@mui/icons-material/QrCode2'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import WalletOutlinedIcon from '@mui/icons-material/WalletOutlined'
import { useNotify } from '../components/Notifier.tsx'
import PoteIcon from '../components/PoteIcon.tsx'
import StoreMapFrame from '../components/StoreMapFrame.tsx'
import type { PlacedOrder } from '../components/PickupForm.tsx'
import { STORES } from '../data/menu.ts'
import { formatPrice } from '../lib/format.ts'
import { mapsUrl } from '../lib/maps.ts'

const NAVY = '#1f4a78'
const card = { bgcolor: '#fff', border: '1px solid #cfe0f1', borderRadius: '24px', p: { xs: 2, md: 3 } } as const

/**
 * Pedido confirmado. En escritorio: a la izquierda el codigo y los pasos, a la derecha la sede y el resumen.
 * En celular: todo en una columna y el detalle del pedido se puede plegar.
 */
export default function Confirmation() {
  const order = (useLocation().state as { order?: PlacedOrder } | null)?.order
  const notify = useNotify()
  const desktop = useMediaQuery(useTheme().breakpoints.up('md'))
  const [open, setOpen] = useState(true)
  if (!order) return <Navigate to="/" replace />

  const store = STORES.find((s) => s.id === order.storeId)
  const inStore = order.paymentMethod === 'tienda'
  const steps = [
    { icon: <StorefrontOutlinedIcon />, text: store ? `Ve a ${store.name}` : 'Ve a la sede' },
    { icon: <QrCode2Icon />, text: 'Muestra tu código o QR' },
    { icon: <WalletOutlinedIcon />, text: inStore ? 'Paga ahí mismo y recoge tu pedido' : 'Recoge tu pedido' },
  ]

  async function copy() {
    try {
      await navigator.clipboard.writeText(order!.code)
      notify.success('Ya puedes pegarlo o dictarlo en la sede.', 'Código copiado')
    } catch {
      notify.error('No pudimos copiarlo. Anótalo o toma una captura.', 'No se copió')
    }
  }

  const codeCard = (
    <Box
      sx={{
        ...card,
        bgcolor: { xs: '#fff', md: NAVY },
        color: { xs: NAVY, md: '#fff' },
        borderColor: { xs: '#cfe0f1', md: NAVY },
        display: 'grid',
        gap: 2.5,
        alignContent: 'start',
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', justifySelf: 'center', gap: { xs: 1.5, sm: 3 }, textAlign: { xs: 'center', sm: 'left' } }}>
        <Box sx={{ p: 1.5, bgcolor: '#fff', borderRadius: 3, border: '2px solid #A9C9E8', lineHeight: 0, flexShrink: 0 }}>
          <QRCodeSVG value={order.code} size={desktop ? 150 : 170} fgColor={NAVY} title={`Código QR del pedido ${order.code}`} />
        </Box>
        <Box sx={{ display: 'grid', gap: 1, justifyItems: { xs: 'center', sm: 'start' } }}>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Código de pedido
          </Typography>
          <Typography sx={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: { xs: '1.9rem', md: '1.8rem' }, lineHeight: 1.1, letterSpacing: 1, whiteSpace: 'nowrap' }}>
            {order.code}
          </Typography>
          <Button
            onClick={copy}
            variant="outlined"
            size="small"
            startIcon={<ContentCopyOutlinedIcon />}
            sx={{ color: 'inherit', borderColor: 'currentColor', '&:hover': { borderColor: 'currentColor', bgcolor: 'rgba(169,201,232,.18)' } }}
          >
            Copiar código
          </Button>
        </Box>
      </Box>

      <Box sx={{ borderTop: '1px solid', borderColor: { xs: '#cfe0f1', md: 'rgba(255,255,255,.25)' }, pt: 2 }}>
        <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Qué sigue</Typography>
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.5 }}>
          {steps.map((s, i) => (
            <Box component="li" key={s.text} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  bgcolor: { xs: '#e8f1fa', md: 'rgba(255,255,255,.14)' },
                  color: { xs: 'primary.main', md: '#fff' },
                }}
                aria-hidden
              >
                {s.icon}
              </Box>
              <Typography>
                <Box component="span" sx={{ fontWeight: 700, mr: 0.75 }}>
                  {i + 1}.
                </Box>
                {s.text}
              </Typography>
            </Box>
          ))}
        </Box>
        {inStore && (
          <Typography variant="body2" sx={{ mt: 1.5, opacity: 0.85 }}>
            Paga en tienda: muéstralo o díctaselo al personal en la sede.
          </Typography>
        )}
      </Box>
    </Box>
  )

  // Dato de la sede con su icono y una etiqueta corta.
  const storeData = (icon: ReactNode, label: string, value: string) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box sx={{ width: 38, height: 38, flexShrink: 0, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: '#e8f1fa', color: 'primary.main' }} aria-hidden>
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }}>
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 600, lineHeight: 1.35 }}>{value}</Typography>
      </Box>
    </Box>
  )

  const storeCard = store ? (
    <Box sx={{ ...card, p: 0, overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, px: { xs: 2, md: 3 }, py: 2 }}>
        <Box>
          <Typography variant="overline" sx={{ display: 'block', fontWeight: 700, letterSpacing: 1.5, lineHeight: 1.6, color: 'primary.main' }}>
            Recoges en
          </Typography>
          <Typography component="h2" sx={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: '1.5rem', lineHeight: 1.2, color: NAVY }}>
            {store.name}
          </Typography>
        </Box>
        {store.main && <Chip label="Sede principal" size="small" sx={{ bgcolor: '#fbe3ea', color: '#a23a58', fontWeight: 600 }} />}
      </Box>
      <StoreMapFrame store={store} sx={{ height: { xs: 200, md: 240 }, borderTop: '1px solid #cfe0f1', borderBottom: '1px solid #cfe0f1' }} />
      <Box sx={{ display: 'grid', gap: 2, p: { xs: 2, md: 3 } }}>
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {storeData(<PlaceOutlinedIcon fontSize="small" />, 'Dirección', store.address)}
          {storeData(<AccessTimeOutlinedIcon fontSize="small" />, 'Horario', store.hours ?? 'Por confirmar')}
        </Box>
        <Button component="a" href={mapsUrl(store.address)} target="_blank" rel="noreferrer" variant="contained" size="large" fullWidth startIcon={<NearMeOutlinedIcon />}>
          Cómo llegar
        </Button>
      </Box>
    </Box>
  ) : (
    order.address && (
      <Box sx={{ ...card, display: 'grid', gap: 1.5 }}>
        <Typography sx={{ fontWeight: 700, color: NAVY }}>Delivery</Typography>
        <Typography>
          {order.address.street}, {order.address.district}
          {order.address.reference && ` (${order.address.reference})`}
        </Typography>
      </Box>
    )
  )

  const detailOpen = desktop || open
  const summaryCard = (
    <Box sx={{ ...card, p: 0, overflow: 'hidden' }}>
      <Box
        component={desktop ? 'div' : 'button'}
        type={desktop ? undefined : 'button'}
        onClick={desktop ? undefined : () => setOpen((v) => !v)}
        aria-expanded={desktop ? undefined : open}
        sx={{
          all: 'unset',
          boxSizing: 'border-box',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 2, md: 3 },
          py: 2,
          cursor: desktop ? 'default' : 'pointer',
        }}
      >
        <Typography sx={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: '1.15rem', color: NAVY }}>{desktop ? 'Resumen del pedido' : 'Detalle de tu pedido'}</Typography>
        {!desktop && <ExpandMoreIcon sx={{ transition: 'transform .2s', transform: open ? 'rotate(180deg)' : 'none', color: 'primary.main' }} />}
      </Box>
      <Collapse in={detailOpen}>
        <Box sx={{ px: { xs: 2, md: 3 }, pb: { xs: 2, md: 3 }, display: 'grid', gap: 1.5 }}>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <PersonOutlineOutlinedIcon color="primary" />
            <Typography>
              {order.mode === 'delivery' ? 'Delivery' : 'Recojo en tienda'} · {order.customerName} · {order.customerPhone}
            </Typography>
          </Box>
          {order.items.map((i) => (
            <Box key={i.id} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', borderTop: '1px dashed #cfe0f1', pt: 1.5 }}>
              <PoteIcon color="primary" />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700 }}>
                  {i.qty} × {i.presentationName} ({i.ml} ml)
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {i.flavors.join(', ')}
                </Typography>
              </Box>
              <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{formatPrice(i.lineTotal)}</Typography>
            </Box>
          ))}
          {order.notes && (
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', borderTop: '1px dashed #cfe0f1', pt: 1.5 }}>
              <AccessTimeOutlinedIcon color="primary" />
              <Typography>{order.notes}</Typography>
            </Box>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #cfe0f1', pt: 1.5, gap: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontFamily: 'Fraunces, serif', fontWeight: 700, fontSize: '1.5rem', color: NAVY }}>Total: {formatPrice(order.total)}</Typography>
            {inStore && <Chip label="Pago: en tienda" sx={{ bgcolor: '#fbe3ea', color: '#a23a58', fontWeight: 600 }} />}
          </Box>
        </Box>
      </Collapse>
    </Box>
  )

  return (
    <Box component="main" className="page" sx={{ maxWidth: 1100, mx: 'auto', display: 'grid', gap: 3, pb: 6 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, textAlign: 'center' }}>
        <CheckCircleIcon sx={{ color: 'success.main', fontSize: { xs: 40, md: 52 } }} />
        <Typography component="h1" sx={{ fontFamily: 'Fraunces, serif', fontWeight: 700, color: 'primary.main', fontSize: { xs: '1.8rem', md: '2.6rem' } }}>
          ¡Pedido confirmado!
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1.1fr' }, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 3 }}>
          {codeCard}
          {storeCard}
        </Box>
        {summaryCard}
      </Box>

      <Alert severity="info" icon={false} sx={{ bgcolor: '#fbe3ea', color: '#a23a58', justifyContent: 'center' }}>
        Tu pedido quedó registrado. Guarda tu código. Versión de prueba: la tienda todavía no recibe avisos de los pedidos.
      </Alert>

      <Button component={Link} to="/" variant="contained" size="large" startIcon={<HomeOutlinedIcon />} sx={{ justifySelf: 'center', minWidth: { sm: 280 } }}>
        Volver al inicio
      </Button>
    </Box>
  )
}
