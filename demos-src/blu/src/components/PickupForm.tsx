import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import DirectionsWalkIcon from '@mui/icons-material/DirectionsWalk'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone'
import RestaurantIcon from '@mui/icons-material/Restaurant'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import QrCode2Icon from '@mui/icons-material/QrCode2'
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined'
import { api, ApiError, getToken } from '../api.ts'
import { useAuth } from '../auth/AuthContext.tsx'
import { useCart } from '../cart/CartContext.tsx'
import { NAME_PATTERN, onlyLetters, onlyPhone, PHONE_PATTERN } from '../lib/inputFilters.ts'
import { clearOrderFlow } from '../lib/orderFlow.ts'
import { useNotify } from './Notifier.tsx'
import ConfirmOrderButton, { type SendStatus } from './ConfirmOrderButton.tsx'
import { DELIVERY_ENABLED } from '../data/menu.ts'
import { findStore } from '../lib/stores.ts'

export type PaymentMethod = 'tienda' | 'online'

/** Pedido tal como lo devuelve el backend al crearlo. */
export type PlacedOrder = {
  id: string
  code: string
  mode: 'delivery' | 'recojo'
  status: string
  paymentMethod: PaymentMethod
  customerName: string
  customerPhone: string
  storeId: string | null
  address: { street: string; district: string; reference?: string } | null
  notes: string
  total: number
  items: {
    id: string
    presentationName: string
    ml: number
    flavors: string[]
    qty: number
    unitPrice: number
    lineTotal: number
  }[]
}

/** Bloque de la pantalla: tarjeta con icono (o numero en escritorio), titulo y una frase que lo explica. */
function Block({
  n,
  title,
  subtitle,
  icon,
  numbered,
  children,
}: {
  n: number
  title: string
  subtitle: string
  icon: ReactNode
  numbered: boolean
  children: ReactNode
}) {
  return (
    <Card sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
        <Box
          sx={{
            flex: 'none',
            width: 40,
            height: 40,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 700,
            ...(numbered ? { bgcolor: 'primary.main', color: '#fff' } : { bgcolor: '#e8f1fa', color: 'primary.main' }),
          }}
        >
          {numbered ? n : icon}
        </Box>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>
      </Box>
      {children}
    </Card>
  )
}

/** Dos formas de aviso a la tienda: recoger a una hora para llevar, o comer en la sede. */
const NOTE_EXAMPLES = [
  {
    icon: <DirectionsWalkIcon />,
    title: 'Para llevar',
    description: 'Dinos a qué hora pasas a recogerlo.',
    text: 'Es para llevar. Paso a recogerlo a las 4:30 p. m.',
    // Parte del texto que el cliente debe cambiar por su hora: queda seleccionada al elegir la opcion.
    editable: '4:30 p. m.',
  },
  {
    icon: <RestaurantIcon />,
    title: 'Comer en la sede',
    description: 'Te lo servimos apenas llegues, para que lo tomes al instante.',
    text: 'Lo comeré en la sede. Por favor, sírvanmelo apenas llegue.',
    editable: '',
  },
]

/** Ultimo paso del pedido: sede de recojo, datos de contacto, forma de pago y confirmacion. */
export default function PickupForm({ onBack, onChangeStore, onStatusChange }: { onBack: () => void; onChangeStore: () => void; onStatusChange?: (status: SendStatus) => void }) {
  const { items, clear, storeId } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const wide = useMediaQuery('(min-width:900px)')
  const notify = useNotify()
  // Sin sesion ni token guardado no se puede pedir. Si hay token pero aun se valida, se deja intentar y decide el servidor.
  const needsAccount = !user && !getToken()
  // Con cuenta pero sin confirmar el correo con el codigo.
  const needsVerify = Boolean(user && !user.emailVerified)

  const [mode, setMode] = useState<PlacedOrder['mode']>(DELIVERY_ENABLED ? 'delivery' : 'recojo')
  const [name, setName] = useState([user?.name, user?.lastName].filter(Boolean).join(' '))
  const [phone, setPhone] = useState(() => onlyPhone(user?.phone ?? ''))
  const [street, setStreet] = useState('')
  const [district, setDistrict] = useState('')
  const [reference, setReference] = useState('')
  // El pago en linea todavia no esta habilitado: solo se puede pagar en tienda.
  const paymentMethod: PaymentMethod = 'tienda'
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<SendStatus>('idle')
  const sending = status === 'loading' || status === 'success'
  const sentRef = useRef(false)
  // La barra fija del móvil muestra el mismo estado del envío.
  useEffect(() => onStatusChange?.(status), [status, onStatusChange])
  // Errores de los campos: se muestran bajo cada campo, sin la burbuja del navegador.
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone' | 'street' | 'district' | 'notes', string>>>({})

  // La sede se elige en el primer paso del pedido.
  const store = findStore(storeId)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (items.length === 0 || sentRef.current) return
    setStatus('idle')

    if (needsAccount || needsVerify) {
      notify.error(
        needsVerify ? 'Confirma tu correo con el código que te enviamos para hacer tu pedido. Tu pedido se queda guardado.' : 'Ingresa o crea tu cuenta para confirmar tu pedido. Tu pedido se queda guardado.',
        needsVerify ? 'Confirma tu correo' : 'Necesitas una cuenta',
      )
      document.getElementById('pickup-account')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    const found: typeof errors = {}
    if (name.trim().length < 2 || !NAME_PATTERN.test(name.trim())) found.name = 'Escribe tu nombre'
    if (!PHONE_PATTERN.test(phone)) found.phone = phone ? 'El celular debe tener 9 dígitos y empezar con 9' : 'Escribe tu celular'
    if (notes.trim().length < 3) found.notes = 'Cuéntanos cómo vas a recoger tu pedido: elige una opción o escribe tu nota'
    if (mode === 'delivery') {
      if (street.trim().length < 3) found.street = 'Escribe la dirección'
      if (district.trim().length < 2) found.district = 'Escribe el distrito'
    }
    setErrors(found)
    const first = (['name', 'phone', 'street', 'district', 'notes'] as const).find((k) => found[k])
    if (first) {
      notify.error('Completa los campos marcados para confirmar tu pedido.', 'Revisa tus datos')
      document.getElementById(`pickup-${first}`)?.focus()
      return
    }

    if (mode === 'recojo' && !store) {
      onChangeStore()
      return
    }

    sentRef.current = true
    setStatus('loading')
    try {
      // El precio y el total los calcula el servidor; solo se envia que se pidio.
      const order = await api<PlacedOrder>('/orders', {
        token: getToken(),
        body: {
          mode,
          paymentMethod,
          customerName: name,
          customerPhone: phone,
          ...(mode === 'delivery' ? { address: { street, district, reference: reference || undefined } } : { storeId }),
          notes: notes || undefined,
          items: items.map(({ presentationId, flavors, qty }) => ({ presentationId, flavors, qty })),
        },
      })
      setStatus('success')
      // Un momento para que se lea "¡Pedido confirmado!" antes de cambiar de pantalla.
      setTimeout(() => {
        clear()
        clearOrderFlow()
        navigate('/pedido-confirmado', { state: { order } })
      }, 900)
    } catch (err) {
      sentRef.current = false
      setStatus('error')
      if (err instanceof ApiError && err.status === 403) {
        notify.error('Confirma tu correo con el código que te enviamos para hacer tu pedido.', 'Confirma tu correo')
      } else if (err instanceof ApiError && err.status === 401) {
        notify.error('Ingresa de nuevo para confirmar tu pedido. Tu pedido se queda guardado.', 'Tu sesión venció')
        document.getElementById('pickup-account')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      } else {
        notify.error(err instanceof Error ? err.message : 'Ocurrió un error. Inténtalo de nuevo.', 'No pudimos enviar tu pedido')
      }
    }
  }

  const comingSoon = (icon: ReactNode, title: string, text: string) => (
    <Card sx={{ bgcolor: '#f3f4f6', opacity: 0.85 }}>
      <Box role="radio" aria-checked={false} aria-disabled sx={{ p: 2, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
        <Box sx={{ flex: 'none', color: 'text.disabled', '& svg': { fontSize: 34 } }}>{icon}</Box>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography sx={{ fontWeight: 700, color: 'text.secondary' }}>{title}</Typography>
            <Chip label="Próximamente" size="small" color="secondary" />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {text}
          </Typography>
        </Box>
      </Box>
    </Card>
  )

  return (
    <Box component="form" id="pickup-form" onSubmit={onSubmit} noValidate sx={{ display: 'grid', gap: 2.5 }}>
      {(needsAccount || needsVerify) && (
        <Card id="pickup-account" sx={{ p: { xs: 2, md: 2.5 }, bgcolor: '#e8f1fa', borderColor: 'primary.main', borderWidth: 2 }}>
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <Box sx={{ flex: 'none', width: 40, height: 40, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: '#fff' }}>
              <PersonOutlinedIcon />
            </Box>
            <Box sx={{ flex: 1, minWidth: 220 }}>
              <Typography sx={{ fontWeight: 700 }}>{needsVerify ? 'Confirma tu correo para hacer tu pedido' : 'Para confirmar tu pedido necesitas una cuenta'}</Typography>
              <Typography variant="body2" color="text.secondary">
                {needsVerify
                  ? `Te enviamos un código de 6 dígitos a ${user?.email}. Escríbelo y vuelves a este mismo paso.`
                  : 'Ingresa o crea tu cuenta en un momento. Tu pedido se queda guardado y vuelves a este mismo paso.'}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              {needsVerify ? (
                <Button component={RouterLink} to="/verificar?volver=%2Fpedir" variant="contained">
                  Escribir el código
                </Button>
              ) : (
                <>
                  <Button component={RouterLink} to="/login?volver=%2Fpedir" variant="contained">
                    Ingresar
                  </Button>
                  <Button component={RouterLink} to="/registro?volver=%2Fpedir" variant="outlined">
                    Crear cuenta
                  </Button>
                </>
              )}
            </Stack>
          </Box>
        </Card>
      )}

      {DELIVERY_ENABLED && (
        <ToggleButtonGroup exclusive value={mode} onChange={(_, v) => v && setMode(v)} color="primary" fullWidth>
          <ToggleButton value="delivery">Delivery</ToggleButton>
          <ToggleButton value="recojo">Recojo en tienda</ToggleButton>
        </ToggleButtonGroup>
      )}

      <Block
        n={1}
        title={mode === 'recojo' ? 'Sede de recojo' : 'Dirección de entrega'}
        subtitle={mode === 'recojo' ? 'Aquí recoges tu pedido.' : '¿Dónde te lo llevamos?'}
        icon={<StorefrontOutlinedIcon />}
        numbered={wide}
      >
        {mode === 'recojo' ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 3, bgcolor: '#e8f1fa', border: 2, borderColor: 'primary.main' }}>
            <StorefrontOutlinedIcon color="primary" />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.25 }}>{store?.name ?? 'Elige tu sede'}</Typography>
              {store && (
                <>
                  <Typography variant="body2" color="text.secondary">
                    {store.address}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {store.hours ?? 'Horario por confirmar'}
                  </Typography>
                </>
              )}
            </Box>
            <Button size="small" onClick={onChangeStore}>
              Cambiar
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField
              id="pickup-street"
              label="Dirección"
              value={street}
              onChange={(e) => {
                setStreet(e.target.value)
                setErrors((p) => ({ ...p, street: undefined }))
              }}
              error={Boolean(errors.street)}
              helperText={errors.street}
              autoComplete="street-address"
              sx={{ gridColumn: { sm: '1 / -1' } }}
            />
            <TextField
              id="pickup-district"
              label="Distrito"
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value)
                setErrors((p) => ({ ...p, district: undefined }))
              }}
              error={Boolean(errors.district)}
              helperText={errors.district}
            />
            <TextField label="Referencia (opcional)" value={reference} onChange={(e) => setReference(e.target.value)} />
            <Typography variant="body2" color="text.secondary" sx={{ gridColumn: { sm: '1 / -1' } }}>
              Costo y zonas de delivery: por confirmar.
            </Typography>
          </Box>
        )}
      </Block>

      <Block n={2} title="Tus datos" subtitle="¿A nombre de quién dejamos el pedido?" icon={<PersonOutlinedIcon />} numbered={wide}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          <TextField
            id="pickup-name"
            label="Nombre"
            value={name}
            onChange={(e) => {
              setName(onlyLetters(e.target.value))
              setErrors((p) => ({ ...p, name: undefined }))
            }}
            error={Boolean(errors.name)}
            helperText={errors.name}
            autoComplete="name"
            slotProps={{
              htmlInput: { required: true },
              input: { startAdornment: <InputAdornment position="start"><PersonOutlinedIcon fontSize="small" /></InputAdornment> },
            }}
          />
          <TextField
            id="pickup-phone"
            label="Celular"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(onlyPhone(e.target.value))
              setErrors((p) => ({ ...p, phone: undefined }))
            }}
            error={Boolean(errors.phone)}
            helperText={errors.phone}
            autoComplete="tel"
            slotProps={{
              htmlInput: { required: true, inputMode: 'numeric' },
              input: { startAdornment: <InputAdornment position="start"><PhoneIphoneIcon fontSize="small" /></InputAdornment> },
            }}
          />
          <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
            <Typography sx={{ fontWeight: 700, mb: 0.25 }}>¿Cómo vas a recoger tu pedido?</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Elige una opción y te escribimos la nota; después puedes cambiarla.
            </Typography>
            <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 2 }} role="radiogroup" aria-label="Cómo vas a recoger tu pedido">
              {NOTE_EXAMPLES.map((ex) => {
                const on = notes === ex.text
                return (
                  <Card key={ex.title} sx={{ borderWidth: 2, borderColor: on ? 'primary.main' : undefined, bgcolor: on ? '#e8f1fa' : undefined }}>
                    <CardActionArea
                      role="radio"
                      aria-checked={on}
                      onClick={() => {
                        const next = on ? '' : ex.text
                        setNotes(next)
                        setErrors((p) => ({ ...p, notes: undefined }))
                        // Deja la hora seleccionada para que el cliente la reemplace escribiendo la suya.
                        if (!on && ex.editable) {
                          setTimeout(() => {
                            const el = document.getElementById('pickup-notes') as HTMLTextAreaElement | null
                            const start = ex.text.indexOf(ex.editable)
                            if (el && start >= 0) {
                              el.focus()
                              el.setSelectionRange(start, start + ex.editable.length)
                            }
                          }, 0)
                        }
                      }}
                      sx={{ p: 1.75, display: 'flex', alignItems: 'flex-start', gap: 1.5, height: '100%' }}
                    >
                      <Box sx={{ flex: 'none', width: 40, height: 40, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: on ? 'primary.main' : '#e8f1fa', color: on ? '#fff' : 'primary.main' }}>
                        {ex.icon}
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, lineHeight: 1.25 }}>{ex.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {ex.description}
                        </Typography>
                      </Box>
                    </CardActionArea>
                  </Card>
                )
              })}
            </Box>
            <TextField
              id="pickup-notes"
              label="Notas"
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value)
                setErrors((p) => ({ ...p, notes: undefined }))
              }}
              error={Boolean(errors.notes)}
              multiline
              minRows={2}
              fullWidth
              placeholder="Ej.: Es para llevar. Paso a recogerlo a las 4:30 p. m."
              slotProps={{ inputLabel: { shrink: true } }}
              helperText={errors.notes}
            />
            <Alert
              severity="info"
              icon={<InfoOutlinedIcon />}
              sx={{ mt: 1.5, bgcolor: '#e8f1fa', color: '#1f4a78', border: 1, borderColor: '#A9C9E8', '& .MuiAlert-message': { fontWeight: 500 } }}
            >
              Si es para llevar, <strong>cambia la hora por la tuya</strong>. También puedes escribir cualquier otra indicación.
            </Alert>
          </Box>
        </Box>
      </Block>

      <Block n={3} title="¿Cómo quieres pagar?" subtitle="Elige cómo vas a pagar tu pedido." icon={<QrCode2Icon />} numbered={wide}>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }} role="radiogroup" aria-label="Forma de pago">
          <Card sx={{ gridColumn: { sm: '1 / -1' }, borderColor: 'primary.main', borderWidth: 2, bgcolor: '#e8f1fa' }}>
            <Box role="radio" aria-checked sx={{ p: 2, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <QrCode2Icon color="primary" sx={{ fontSize: 40, flex: 'none' }} />
              <Box>
                <Typography sx={{ fontWeight: 700 }}>Pagar en tienda</Typography>
                <Typography variant="body2" color="text.secondary">
                  Al confirmar te damos un código y un QR. En la sede, muéstralo o díctaselo al personal y paga ahí mismo.
                </Typography>
              </Box>
            </Box>
          </Card>
          {comingSoon(<CreditCardOutlinedIcon />, 'Tarjeta', 'Pago con tarjeta desde la web.')}
          {comingSoon(<PhoneIphoneIcon />, 'Yape', 'Pago con Yape desde la web.')}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          No se cobrará nada al confirmar el pedido.
        </Typography>
      </Block>

      {items.length === 0 && (
        <Alert severity="warning">Tu pedido está vacío. Vuelve atrás y añade al menos un pote para poder confirmar.</Alert>
      )}

      <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'space-between' }}>
        <Button type="button" onClick={onBack} disabled={sending}>
          Atrás
        </Button>
        {/* En el movil el boton de confirmar va en la barra fija de abajo. */}
        {wide && (
          <ConfirmOrderButton status={status} label="Confirmar pedido" size="lg" disabled={items.length === 0} />
        )}
      </Stack>
    </Box>
  )
}
