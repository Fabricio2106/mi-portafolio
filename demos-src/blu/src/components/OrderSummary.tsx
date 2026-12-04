import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import { itemPrice, useCart, type CartItem } from '../cart/CartContext.tsx'
import { PRESENTATIONS } from '../data/menu.ts'
import { formatPrice } from '../lib/format.ts'

const qtyBtn = { minWidth: 30, width: 30, height: 30, p: 0, borderRadius: '50%', fontSize: '1.1rem' } as const

/**
 * Resumen del pedido. Usa el mismo diseno que "Tus potes" del paso de sabores: potes agrupados por tamano,
 * con su cantidad. Con `editable` permite cambiar la cantidad o eliminar un pote.
 */
export default function OrderSummary({ editable = false, action }: { editable?: boolean; action?: React.ReactNode }) {
  const { items, total, setQty, remove } = useCart()

  const groups = PRESENTATIONS.map((p) => ({ p, lines: items.filter((i) => i.presentationId === p.id) })).filter((g) => g.lines.length > 0)

  /**
   * Un pote del pedido. Arriba el nombre y el importe de la linea (precio x cantidad);
   * abajo el precio de cada uno y los controles de cantidad.
   */
  const row = (item: CartItem, label: string) => {
    const unit = PRESENTATIONS.find((p) => p.id === item.presentationId)?.price ?? null
    const controls = editable ? (
      <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center', flex: 'none' }} aria-label={`Cantidad de ${label}`}>
        <Button aria-label={`Quitar uno: ${label}`} disabled={item.qty <= 1} onClick={() => setQty(item.id, item.qty - 1)} sx={{ ...qtyBtn, border: 1, borderColor: 'divider' }}>
          −
        </Button>
        <Typography sx={{ minWidth: 22, textAlign: 'center', fontWeight: 700 }}>{item.qty}</Typography>
        <Button aria-label={`Añadir uno más: ${label}`} onClick={() => setQty(item.id, item.qty + 1)} sx={{ ...qtyBtn, border: 1, borderColor: 'primary.main' }}>
          +
        </Button>
        <IconButton
          aria-label={`Eliminar ${label}`}
          title="Eliminar este pote"
          size="small"
          onClick={() => remove(item.id)}
          sx={{ ml: 0.5, color: 'text.secondary', '&:hover': { color: '#b34a4a', bgcolor: '#fdf0f0' } }}
        >
          <DeleteOutlinedIcon fontSize="small" />
        </IconButton>
      </Stack>
    ) : (
      <Typography variant="body2" color="text.secondary">
        Cantidad: {item.qty}
      </Typography>
    )

    return (
      <Box key={item.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25, px: 1.25, py: 1.25, borderRadius: 2.5 }}>
        <Box
          sx={{ flex: 'none', width: 22, height: 22, mt: '1px', borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700, bgcolor: '#fff', color: 'primary.main', border: 2, borderColor: 'primary.main' }}
        >
          ✓
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
            <Typography sx={{ fontWeight: 700, lineHeight: 1.25 }}>{label}</Typography>
            <Typography sx={{ fontWeight: 800, color: 'primary.main', whiteSpace: 'nowrap' }}>{formatPrice(itemPrice(item))}</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            {item.flavors.join(', ')}
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mt: 0.75, flexWrap: 'wrap' }}>
            <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap', bgcolor: '#eef4fb', borderRadius: 999, px: 1.1, py: 0.35, lineHeight: 1.4 }}>
              {formatPrice(unit)} c/u
            </Typography>
            {controls}
          </Box>
        </Box>
      </Box>
    )
  }

  return (
    <Card component="aside" sx={{ p: 2.5, mb: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
        Tu pedido
      </Typography>
      {items.length === 0 ? (
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Aún no agregaste nada. Elige un pote para empezar.
        </Typography>
      ) : (
        <Box
          sx={{
            maxHeight: 'min(640px, calc(100vh - 470px))',
            minHeight: 120,
            overflowY: 'auto',
            pr: 0.75,
            mr: -0.75,
            scrollbarWidth: 'thin',
            scrollbarColor: '#A9C9E8 transparent',
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-track': { background: '#eef4fb', borderRadius: 8 },
            '&::-webkit-scrollbar-thumb': { background: '#A9C9E8', borderRadius: 8, border: '2px solid #eef4fb' },
            '&::-webkit-scrollbar-thumb:hover': { background: '#4a8ac8' },
          }}
        >
          {groups.map(({ p, lines }) => (
            <Box key={p.id} sx={{ mb: 1 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'primary.main', textTransform: 'uppercase', letterSpacing: 0.5, px: 0.5, mb: 0.25 }}>
                {p.name} · {lines.reduce((n, l) => n + l.qty, 0)}
              </Typography>
              <Stack spacing={0.5}>{lines.map((l, k) => row(l, lines.length > 1 ? `Pote ${k + 1}` : 'Pote'))}</Stack>
            </Box>
          ))}
        </Box>
      )}

      {/* Total del pedido, bien visible: es lo que se paga al recoger. */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mt: 1.5, pt: 1.5, borderTop: 2, borderColor: 'primary.light' }}>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          Total
        </Typography>
        <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, color: 'primary.main', lineHeight: 1 }}>{formatPrice(total)}</Typography>
      </Box>

      {action}
      {!editable && items.length > 0 && (
        <Button component={Link} to="/pedir" size="small" sx={{ mt: 1 }}>
          Modificar pedido
        </Button>
      )}
    </Card>
  )
}
