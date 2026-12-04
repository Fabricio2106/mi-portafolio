import { useEffect, useRef, useState } from 'react'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Stepper from '@mui/material/Stepper'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined'
import IconButton from '@mui/material/IconButton'
import { useSearchParams } from 'react-router-dom'
import { useCart } from '../cart/CartContext.tsx'
import OrderSummary from '../components/OrderSummary.tsx'
import PickupForm from '../components/PickupForm.tsx'
import ConfirmOrderButton, { type SendStatus } from '../components/ConfirmOrderButton.tsx'
import PoteImage from '../components/PoteImage.tsx'
import StoreStep from '../components/StoreStep.tsx'
import { flavorColor, flavorImage, GELATOS, SORBETES } from '../data/flavors.ts'
import { DELIVERY_ENABLED, PRESENTATIONS, type PresentationId } from '../data/menu.ts'
import { flavorsLabel, formatPrice } from '../lib/format.ts'
import { useNotify } from '../components/Notifier.tsx'
import { loadOrderFlow, ORDER_STEP, saveOrderFlow, type DraftPote, type OrderFlow } from '../lib/orderFlow.ts'
import { findStore, flavorListToConfirm, missingFlavors, storeFlavors } from '../lib/stores.ts'

const STEPS = ['Sede', 'Pote y cantidad', 'Sabores', DELIVERY_ENABLED ? 'Entrega y pago' : 'Recojo y pago']
const { STORE, POTS, FLAVORS, PICKUP: LAST } = ORDER_STEP

type Line = { presentationId: PresentationId; flavors: string[]; qty: number }

/** Junta los potes que llevan el mismo tamaño y los mismos sabores. */
function groupLines(pots: DraftPote[], flavorsBy: Record<number, string[]>) {
  const grouped = new Map<string, Line>()
  for (const d of pots) {
    const flavors = flavorsBy[d.uid] ?? []
    const key = `${d.presentationId}|${flavors.join(',')}`
    const found = grouped.get(key)
    if (found) found.qty += d.qty
    else grouped.set(key, { presentationId: d.presentationId, flavors, qty: d.qty })
  }
  return [...grouped.values()]
}

const lineKey = (l: Line) => `${l.presentationId}|${[...l.flavors].sort().join('|')}`

/** Flujo de pedido por pasos. `initialStep` permite abrirlo directo en el ultimo paso (/checkout). */
export default function Order({ initialStep = STORE }: { initialStep?: number }) {
  const [params, setParams] = useSearchParams()
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle')
  const { add, take, items, count, total, storeId, setStore } = useCart()
  // Con sede elegida y todos los potes del carrito disponibles en ella se puede seguir donde se estaba.
  const storeOk = Boolean(storeId) && items.every((i) => missingFlavors(storeId, i.flavors).length === 0)
  const wide = useMediaQuery('(min-width:900px)')
  const notify = useNotify()

  const initial = PRESENTATIONS.find((p) => p.id === params.get('p'))?.id
  // Al recargar la pagina se recupera el avance guardado, salvo que se llegue eligiendo un pote desde la Home o por /checkout.
  const [saved] = useState<OrderFlow | null>(() => {
    if (initialStep !== STORE || initial) return null
    const flow = loadOrderFlow()
    if (!flow || !Array.isArray(flow.draft)) return null
    const valid =
      flow.step === STORE || (storeOk && (flow.step === POTS || (flow.step === FLAVORS && flow.draft.length > 0) || (flow.step === LAST && items.length > 0)))
    if (!valid) return null
    const withQty = (list: DraftPote[]) => list.map((d) => ({ ...d, qty: d.qty ?? 1 }))
    return { ...flow, draft: withQty(flow.draft), lastBatch: flow.lastBatch ? { ...flow.lastBatch, draft: withQty(flow.lastBatch.draft) } : null, cur: Math.min(Math.max(flow.cur ?? 0, 0), Math.max(flow.draft.length - 1, 0)) }
  })
  const nextUid = useRef(
    saved ? Math.max(0, ...saved.draft.map((d) => d.uid), ...(saved.lastBatch?.draft.map((d) => d.uid) ?? [])) + 1 : 1,
  )
  // La sede es lo primero: se salta solo si ya está elegida y se llega con un pote (desde la portada) o a confirmar.
  const [step, setStep] = useState<number>(() => {
    if (saved) return saved.step
    if (initialStep === LAST) return storeOk && items.length > 0 ? LAST : STORE
    return initial && storeOk ? POTS : STORE
  })
  // Sede marcada en el paso 1, antes de confirmarla con "Siguiente".
  const [pick, setPick] = useState(storeId)
  const [fromPickup, setFromPickup] = useState(false)
  // Cambio de sede pendiente de aceptar porque quita sabores.
  const [pendingStore, setPendingStore] = useState<string | null>(null)
  // Potes que el cliente esta armando ahora, uno por unidad.
  const [draft, setDraft] = useState<DraftPote[]>(() => saved?.draft ?? (initial ? [{ uid: nextUid.current++, presentationId: initial, qty: 1 }] : []))
  const [flavorsBy, setFlavorsBy] = useState<Record<number, string[]>>(saved?.flavorsBy ?? {})
  // Indice del pote cuyos sabores se estan eligiendo (un pote por pantalla).
  const [cur, setCur] = useState(saved?.cur ?? 0)
  const [drawer, setDrawer] = useState(false)
  // Si el cliente intenta agregar con potes sin sabores, se avisa y se resaltan en "Tus potes".
  const [attempted, setAttempted] = useState(false)
  // Ultimo lote enviado al pedido con "Agregar y continuar"; permite volver a editar sus sabores.
  const [lastBatch, setLastBatch] = useState<OrderFlow['lastBatch']>(saved?.lastBatch ?? null)

  // El pote elegido desde la Home (?p=...) solo vale al llegar: se quita de la direccion para que
  // recargar la pagina recupere el avance guardado (por ejemplo el paso 3) en vez de empezar de nuevo.
  useEffect(() => {
    if (params.get('p')) setParams({}, { replace: true })
  }, [params, setParams])

  // Guarda el avance para que recargar la pagina no lo pierda.
  useEffect(() => {
    saveOrderFlow({ step, draft, flavorsBy, cur, lastBatch })
  }, [step, draft, flavorsBy, cur, lastBatch])

  const countOf = (id: PresentationId) => draft.filter((d) => d.presentationId === id).reduce((n, d) => n + d.qty, 0)
  const unitCount = draft.reduce((n, d) => n + d.qty, 0)
  const sizes = PRESENTATIONS.filter((p) => countOf(p.id) > 0)
  const presOf = (d: DraftPote) => PRESENTATIONS.find((p) => p.id === d.presentationId)!
  const draftTotal = draft.reduce<number | null>((sum, d) => {
    const price = presOf(d).price
    return sum === null || price === null ? null : sum + price * d.qty
  }, 0)

  const ready = draft.length > 0 && draft.every((d) => (flavorsBy[d.uid] ?? []).length > 0)

  /** "Pote mediano" o, si hay varios del mismo tamano, "Pote mediano #2". */
  const labelOf = (d: DraftPote) => {
    const same = draft.filter((x) => x.presentationId === d.presentationId)
    const name = presOf(d).name
    return same.length > 1 ? `${name} #${same.indexOf(d) + 1}` : name
  }

  const sizeOrder = (d: DraftPote) => PRESENTATIONS.findIndex((p) => p.id === d.presentationId)
  const addPote = (id: PresentationId) =>
    setDraft((prev) => [...prev, { uid: nextUid.current++, presentationId: id, qty: 1 }].sort((a, b) => sizeOrder(a) - sizeOrder(b)))
  // Quita un pote de ese tamano: baja la cantidad del ultimo renglon o lo elimina si era uno solo.
  const removeOne = (id: PresentationId) =>
    setDraft((prev) => {
      const last = [...prev].reverse().find((d) => d.presentationId === id)
      if (!last) return prev
      return last.qty > 1 ? prev.map((d) => (d === last ? { ...d, qty: d.qty - 1 } : d)) : prev.filter((d) => d !== last)
    })
  const removeSize = (id: PresentationId) => setDraft((prev) => prev.filter((d) => d.presentationId !== id))

  // Si el pote admite 1 solo sabor, elegir otro reemplaza al anterior.
  const toggle = (uid: number, max: number, name: string) =>
    setFlavorsBy((prev) => {
      const cur = prev[uid] ?? []
      const next = cur.includes(name) ? cur.filter((f) => f !== name) : cur.length < max ? [...cur, name] : max === 1 ? [name] : cur
      return { ...prev, [uid]: next }
    })

  /** Pasa los potes armados al pedido (agrupando los que llevan los mismos sabores) y reinicia. */
  function addCurrent(next: number) {
    if (!ready) return
    setAttempted(false)
    for (const item of groupLines(draft, flavorsBy)) add(item)
    if (next === LAST) {
      setLastBatch({ draft, flavorsBy })
    } else {
      setLastBatch(null)
      setDraft([])
      setFlavorsBy({})
    }
    setCur(0)
    setStep(next)
  }

  /**
   * Lo que cambiaría al pasar a otra sede: potes en armado y potes del carrito con sabores que ella no tiene.
   * Los del último lote están en ambos lados, así que en el carrito se descuentan para no contarlos dos veces.
   */
  function storeConflicts(next: string) {
    const mirrored = new Map<string, number>()
    for (const l of lastBatch ? groupLines(lastBatch.draft, lastBatch.flavorsBy) : []) mirrored.set(lineKey(l), (mirrored.get(lineKey(l)) ?? 0) + l.qty)
    const others = items.flatMap((i) => {
      const qty = i.qty - (mirrored.get(lineKey(i)) ?? 0)
      return qty > 0 ? [{ presentationId: i.presentationId, flavors: i.flavors, qty }] : []
    })
    const inCart = others.filter((l) => missingFlavors(next, l.flavors).length > 0)
    const inDraft = draft.filter((d) => missingFlavors(next, flavorsBy[d.uid] ?? []).length > 0)
    return { inCart, inDraft }
  }

  /** Confirma la sede. Los potes afectados se conservan, sin los sabores que no hay, para completarlos. */
  function applyStore(next: string) {
    const { inCart, inDraft } = storeConflicts(next)
    setPendingStore(null)
    window.scrollTo(0, 0)
    if (inCart.length === 0 && inDraft.length === 0) {
      setStore(next)
      setStep(lastBatch || (fromPickup && items.length > 0) ? LAST : POTS)
      setFromPickup(false)
      return
    }
    // El último lote vuelve a estar en armado: se saca del carrito antes de cambiarlo.
    if (lastBatch) for (const line of groupLines(lastBatch.draft, lastBatch.flavorsBy)) take(line)
    setLastBatch(null)
    setStore(next)
    const moved = inCart.map((l) => ({ pote: { uid: nextUid.current++, presentationId: l.presentationId, qty: l.qty }, flavors: l.flavors }))
    const nextDraft = [...draft, ...moved.map((m) => m.pote)].sort((a, b) => sizeOrder(a) - sizeOrder(b))
    const nextFlavors: Record<number, string[]> = {}
    for (const d of nextDraft) {
      const chosen = moved.find((m) => m.pote.uid === d.uid)?.flavors ?? flavorsBy[d.uid] ?? []
      nextFlavors[d.uid] = chosen.filter((f) => storeFlavors(next).includes(f))
    }
    const affected = new Set([...inDraft.map((d) => d.uid), ...moved.map((m) => m.pote.uid)])
    setDraft(nextDraft)
    setFlavorsBy(nextFlavors)
    setCur(Math.max(0, nextDraft.findIndex((d) => affected.has(d.uid))))
    setFromPickup(false)
    setStep(FLAVORS)
  }

  /** "Siguiente" del paso de sede: si el cambio quita sabores, primero se avisa. */
  function confirmStore() {
    if (!pick) return
    const { inCart, inDraft } = storeConflicts(pick)
    if (inCart.length > 0 || inDraft.length > 0) setPendingStore(pick)
    else applyStore(pick)
  }

  function changeStore() {
    setPick(storeId)
    setFromPickup(step === LAST)
    setStep(STORE)
    window.scrollTo(0, 0)
  }

  /** "Agregar y continuar": si algun pote no tiene sabores, avisa, lo resalta en "Tus potes" y lleva a el. */
  function tryAdd() {
    if (ready) {
      addCurrent(LAST)
      return
    }
    const idx = draft.findIndex((d) => (flavorsBy[d.uid] ?? []).length === 0)
    setAttempted(true)
    const lacking = draft.filter((d) => (flavorsBy[d.uid] ?? []).length === 0)
    notify.error(
      `Te falta elegir los sabores de ${lacking.length === 1 ? 'un pote' : `${lacking.length} potes`}${lacking.length <= 3 ? `: ${lacking.map((d) => labelOf(d)).join(', ')}` : ''}. Están resaltados en "Tus potes".`,
      'Faltan sabores',
    )
    setCur(idx)
    setTimeout(() => document.getElementById(`pote-row-${draft[idx].uid}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 80)
  }

  /** Atras desde Recojo: vuelve a los sabores del ultimo pote agregado, que sale del pedido mientras se edita. */
  function backFromPickup() {
    if (!lastBatch) {
      setStep(POTS)
      return
    }
    for (const item of groupLines(lastBatch.draft, lastBatch.flavorsBy)) take(item)
    setDraft(lastBatch.draft)
    setFlavorsBy(lastBatch.flavorsBy)
    setLastBatch(null)
    setCur(lastBatch.draft.length - 1)
    setStep(FLAVORS)
  }

  const flavorGroup = (d: DraftPote, max: number, title: string, hint: string, names: string[]) => {
    const picked = flavorsBy[d.uid] ?? []
    const full = picked.length >= max
    return (
      <Box sx={{ mb: 2.5 }}>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>
          {title} <Typography component="span" color="text.secondary">· {hint}</Typography>
        </Typography>
        {wide ? (
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(5, 1fr)' }}>
            {names.map((name) => {
              const on = picked.includes(name)
              const disabled = full && max > 1 && !on
              const img = flavorImage(name)
              return (
                <Card
                  key={name}
                  onClick={() => !disabled && toggle(d.uid, max, name)}
                  role="checkbox"
                  aria-checked={on}
                  aria-disabled={disabled}
                  tabIndex={disabled ? -1 : 0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
                      e.preventDefault()
                      toggle(d.uid, max, name)
                    }
                  }}
                  sx={{
                    position: 'relative',
                    textAlign: 'center',
                    p: 1.2,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    opacity: disabled ? 0.45 : 1,
                    bgcolor: title === 'Sorbettos' ? '#fbe3ea' : '#e8f1fa',
                    border: 2,
                    borderColor: on ? 'primary.main' : 'transparent',
                    transition: 'border-color .15s',
                  }}
                >
                  {on && (
                    <Box sx={{ position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: '50%', bgcolor: 'primary.main', color: '#fff', fontSize: 14, lineHeight: '22px', fontWeight: 700 }}>
                      ✓
                    </Box>
                  )}
                  <Box sx={{ width: 64, height: 64, mx: 'auto', mb: 0.8, borderRadius: '50%', overflow: 'hidden', border: '3px solid #fff', bgcolor: flavorColor(name) }}>
                    {img && <Box component="img" src={img} alt="" loading="lazy" sx={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />}
                  </Box>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>{name}</Typography>
                </Card>
              )
            })}
          </Box>
        ) : (
          <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
            {names.map((name) => {
              const on = picked.includes(name)
              return (
                <Chip
                  key={name}
                  label={name}
                  clickable
                  color={on ? 'primary' : 'default'}
                  variant={on ? 'filled' : 'outlined'}
                  disabled={full && max > 1 && !on}
                  onClick={() => toggle(d.uid, max, name)}
                  icon={<Box component="span" sx={{ width: 14, height: 14, borderRadius: '50%', bgcolor: flavorColor(name), border: '1px solid rgba(0,0,0,.15)', ml: '10px !important' }} />}
                  sx={{ fontSize: '0.95rem', py: 2.2 }}
                />
              )
            })}
          </Stack>
        )}
      </Box>
    )
  }

  const doneCount = draft.filter((d) => (flavorsBy[d.uid] ?? []).length > 0).length

  /** Cambia la cantidad de potes iguales de un renglon (entre 1 y 20). Los sabores valen para todos. */
  const changeQty = (uid: number, delta: number) =>
    setDraft((prev) => prev.map((d) => (d.uid === uid ? { ...d, qty: Math.min(20, Math.max(1, d.qty + delta)) } : d)))

  /** Elimina un renglon completo (con todos sus potes). Si no queda ninguno, vuelve al paso 1. */
  const removeLine = (uid: number) => {
    const idx = draft.findIndex((d) => d.uid === uid)
    const rest = draft.filter((d) => d.uid !== uid)
    setFlavorsBy((prev) => {
      const { [uid]: _gone, ...others } = prev
      return others
    })
    if (rest.length === 0) {
      setDraft([])
      setCur(0)
      setDrawer(false)
      setAttempted(false)
      setStep(POTS)
      return
    }
    setDraft(rest)
    setCur(idx < cur ? cur - 1 : Math.min(cur, rest.length - 1))
  }

  /** Un renglon por pote: icono de estado, sabores y su cantidad. */
  const poteRow = (d: DraftPote, i: number, label: string) => {
    const picked = flavorsBy[d.uid] ?? []
    const current = i === cur
    const done = !current && picked.length > 0
    const lacking = attempted && picked.length === 0
    return (
      <Box
        key={d.uid}
        id={`pote-row-${d.uid}`}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          borderRadius: 2.5,
          border: 2,
          borderColor: lacking ? '#d97b7b' : current ? 'primary.main' : 'transparent',
          bgcolor: lacking ? '#fdf0f0' : current ? '#e8f1fa' : undefined,
        }}
      >
        <Button
          onClick={() => {
            setCur(i)
            setDrawer(false)
          }}
          aria-current={current ? 'step' : undefined}
          sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-start', gap: 1.25, textAlign: 'left', textTransform: 'none', color: 'text.primary', px: 1.25, py: 1, borderRadius: 2.5 }}
        >
          <Box
            sx={{
              flex: 'none',
              width: 22,
              height: 22,
              mt: '1px',
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              fontSize: 13,
              fontWeight: 700,
              bgcolor: current ? 'primary.main' : '#fff',
              color: 'primary.main',
              border: current ? 0 : 2,
              borderColor: done ? 'primary.main' : lacking ? '#d97b7b' : 'divider',
            }}
          >
            {current ? <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#fff' }} /> : done ? '✓' : ''}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, lineHeight: 1.25 }}>{label}</Typography>
            <Typography variant="body2" sx={{ fontWeight: lacking ? 700 : 400 }} color={picked.length ? 'text.secondary' : lacking ? '#b34a4a' : 'text.secondary'}>
              {picked.length ? picked.join(', ') : lacking ? 'Falta elegir sus sabores' : `Elige hasta ${presOf(d).maxFlavors} ${presOf(d).maxFlavors === 1 ? 'sabor' : 'sabores'}`}
            </Typography>
          </Box>
        </Button>
        <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center', pr: 1, flex: 'none' }} aria-label={`Cantidad de ${label}`}>
          <Button aria-label={`Quitar uno: ${label}`} disabled={d.qty <= 1} onClick={() => changeQty(d.uid, -1)} sx={{ minWidth: 30, width: 30, height: 30, p: 0, borderRadius: '50%', border: 1, borderColor: 'divider', fontSize: '1.1rem' }}>
            −
          </Button>
          <Typography sx={{ minWidth: 22, textAlign: 'center', fontWeight: 700 }}>{d.qty}</Typography>
          <Button aria-label={`Añadir uno más: ${label}`} onClick={() => changeQty(d.uid, 1)} sx={{ minWidth: 30, width: 30, height: 30, p: 0, borderRadius: '50%', border: 1, borderColor: 'primary.main', fontSize: '1.1rem' }}>
            +
          </Button>
          <IconButton
            aria-label={`Eliminar ${label}`}
            title="Eliminar este pote"
            size="small"
            onClick={() => removeLine(d.uid)}
            sx={{ ml: 0.5, color: 'text.secondary', '&:hover': { color: '#b34a4a', bgcolor: '#fdf0f0' } }}
          >
            <DeleteOutlinedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Box>
    )
  }

  /** Renglones de un tamano, llamados "Pote 1", "Pote 2"... dentro de su grupo. */
  const groupRows = (id: PresentationId) => {
    const group = draft.map((d, i) => ({ d, i })).filter(({ d }) => d.presentationId === id)
    return group.map(({ d, i }, k) => poteRow(d, i, group.length > 1 ? `Pote ${k + 1}` : 'Pote'))
  }

  /** Panel lateral del paso de sabores: los potes agrupados por tamano, en el mismo orden en que se eligen los sabores. */
  const draftPanel = draft.length > 0 && (
    <Card sx={{ p: 2.5, mb: 2 }}>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        Tus potes
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {doneCount} de {draft.length} {draft.length === 1 ? 'listo' : 'listos'}
      </Typography>
      <LinearProgress variant="determinate" value={(doneCount / draft.length) * 100} sx={{ mb: 1.5, borderRadius: 1 }} />
      <Box
        sx={{
          maxHeight: 'min(640px, calc(100vh - 470px))',
          minHeight: 220,
          overflowY: 'auto',
          pr: 0.75,
          mr: -0.75,
          // Scroll fino y del color de BLU
          scrollbarWidth: 'thin',
          scrollbarColor: '#A9C9E8 transparent',
          '&::-webkit-scrollbar': { width: 8 },
          '&::-webkit-scrollbar-track': { background: '#eef4fb', borderRadius: 8 },
          '&::-webkit-scrollbar-thumb': { background: '#A9C9E8', borderRadius: 8, border: '2px solid #eef4fb' },
          '&::-webkit-scrollbar-thumb:hover': { background: '#4a8ac8' },
        }}
      >
        {sizes.map((p) => (
          <Box key={p.id} sx={{ mb: 1 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: 'primary.main', textTransform: 'uppercase', letterSpacing: 0.5, px: 0.5, mb: 0.25 }}>
              {p.name} · {countOf(p.id)}
            </Typography>
            <Stack spacing={0.5}>{groupRows(p.id)}</Stack>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1.5, fontWeight: 700 }}>
        <span>Subtotal</span>
        <span>{formatPrice(draftTotal)}</span>
      </Box>
    </Card>
  )

  /** Hoja del movil: los potes agrupados por tamano en acordeon. */
  const draftSheet = (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 700, textAlign: 'center', mb: 1.5 }}>
        Tus potes
      </Typography>
      {sizes.map((p, idx) => (
        <Accordion key={p.id} defaultExpanded={idx === 0} disableGutters elevation={0} sx={{ border: 1, borderColor: 'divider', mb: 1, '&:before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Typography sx={{ fontWeight: 700 }}>
              {countOf(p.id)} × {p.name}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ pt: 0 }}>{groupRows(p.id)}</AccordionDetails>
        </Accordion>
      ))}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', my: 1.5, fontWeight: 700 }}>
        <span>Subtotal</span>
        <span>{formatPrice(draftTotal)}</span>
      </Box>
      <Button fullWidth variant="contained" size="large" onClick={() => setDrawer(false)}>
        Seguir
      </Button>
    </Box>
  )
  const mobileDraft = step === FLAVORS && draft.length > 0
  const store = findStore(storeId)
  const available = storeFlavors(storeId)
  const pending = findStore(pendingStore)

  /** Recordatorio de la sede en los pasos de potes y sabores. */
  const storeBar = store && (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap', p: 1.25, mb: 2.5, borderRadius: 3, border: 1, borderColor: '#A9C9E8', bgcolor: '#fff' }}>
      <StorefrontOutlinedIcon color="primary" />
      <Typography sx={{ flex: 1, minWidth: 0 }}>
        Recoges en <strong>{store.name}</strong>
        {flavorListToConfirm(store.id) && (
          <Typography component="span" variant="body2" color="text.secondary">
            {' '}
            · sabores por confirmar
          </Typography>
        )}
      </Typography>
      <Button size="small" onClick={changeStore}>
        Cambiar sede
      </Button>
    </Box>
  )

  const showAside = step !== STORE && (step === LAST || (step === FLAVORS && draft.length > 0) || items.length > 0)
  const aside = (
    <Box sx={{ position: 'sticky', top: 88, ...(step === LAST && { mb: { md: '46px' } }) }}>
      {step === FLAVORS && draftPanel}
      {(step === LAST || items.length > 0) && <OrderSummary editable />}
    </Box>
  )

  const content = (
    <>
      {step === STORE && <StoreStep selectedId={pick} onSelect={setPick} onNext={confirmStore} showNext={wide} />}

      {step === POTS && (
        <Box>
          {storeBar}
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
            Elige tus potes
          </Typography>
          <Alert
            severity="info"
            icon={false}
            sx={{ mb: 2.5, bgcolor: '#e8f1fa', color: '#1f4a78', border: 1, borderColor: '#A9C9E8', '& .MuiAlert-message': { width: '100%' } }}
          >
            <Typography sx={{ fontWeight: 700, mb: 0.75 }}>¡Arma tu pedido a tu gusto!</Typography>
            <Box component="ol" sx={{ m: 0, pl: 2.5, listStyle: 'decimal', '& li': { mb: 0.5, display: 'list-item' } }}>
              <li>
                <strong>Elige el tamaño</strong> de tus potes y pulsa <strong>"+ Añadir"</strong>. Puedes pedir varios y mezclar tamaños: personales, medianos y grandes.
              </li>
              <li>
                <strong>Escoge los sabores</strong> de cada pote entre los de tu sede:{' '}
                {PRESENTATIONS.map((x) => `${x.name.replace('Pote ', '')} hasta ${x.maxFlavors}`).join(', ')}.
              </li>
              <li>
                <strong>{DELIVERY_ENABLED ? 'Confirma tu pedido' : 'Recoge en tu sede'}</strong>{' '}
                {DELIVERY_ENABLED ? 'y elige cómo pagarlo.' : 'y paga en tienda.'}
              </li>
            </Box>
            <Box sx={{ mt: 1.25, p: 1, borderRadius: 1.5, bgcolor: '#fff', border: 1, borderColor: '#A9C9E8' }}>
              <Typography variant="body2">
                <strong>¿Quieres varios potes con los mismos sabores?</strong> Añade <strong>uno solo</strong> y, en el paso de sabores, súbele la cantidad en "Tus potes". Añade más potes solo si cada uno llevará sabores diferentes.
              </Typography>
            </Box>
          </Alert>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
            {PRESENTATIONS.map((p) => {
              const q = countOf(p.id)
              return (
                <Card key={p.id} sx={{ p: 2, textAlign: 'center', display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ height: 110, display: 'grid', placeItems: 'center', '& svg, & img': { height: 105, width: 'auto' } }}>
                    <PoteImage presentation={p} />
                  </Box>
                  <Typography sx={{ fontWeight: 700 }}>{p.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {p.ml} ml · {flavorsLabel(p.maxFlavors)}
                  </Typography>
                  <Typography sx={{ color: 'primary.main', fontWeight: 700, py: 1 }}>{formatPrice(p.price)}</Typography>
                  {q === 0 ? (
                    <Button variant="contained" fullWidth onClick={() => addPote(p.id)} sx={{ mt: 'auto' }}>
                      + Añadir
                    </Button>
                  ) : (
                    <Stack direction="row" sx={{ mt: 'auto', alignItems: 'center', justifyContent: 'space-between', border: 1, borderColor: 'primary.main', borderRadius: 999, p: 0.5 }}>
                      <Button aria-label={`Menos ${p.name}`} onClick={() => removeOne(p.id)} sx={{ minWidth: 40, width: 40, height: 40, borderRadius: '50%', fontSize: '1.3rem' }}>
                        −
                      </Button>
                      <Typography sx={{ fontWeight: 700 }}>{q}</Typography>
                      <Button aria-label={`Más ${p.name}`} onClick={() => addPote(p.id)} sx={{ minWidth: 40, width: 40, height: 40, borderRadius: '50%', fontSize: '1.3rem' }}>
                        +
                      </Button>
                    </Stack>
                  )}
                </Card>
              )
            })}
          </Box>

          {sizes.length > 0 && (
            <Card sx={{ p: 2.5, mt: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Tu selección
              </Typography>
              <Stack divider={<Divider />}>
                {sizes.map((p) => (
                  <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1 }}>
                    <Typography>
                      <strong>{countOf(p.id)}</strong> × {p.name}
                    </Typography>
                    <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                      <Typography sx={{ fontWeight: 700 }}>{formatPrice(p.price === null ? null : p.price * countOf(p.id))}</Typography>
                      <Button size="small" color="inherit" onClick={() => removeSize(p.id)}>
                        Quitar
                      </Button>
                    </Stack>
                  </Box>
                ))}
              </Stack>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, pt: 1.5, borderTop: 1, borderColor: 'divider', fontWeight: 700 }}>
                <span>Subtotal ({unitCount} {unitCount === 1 ? 'pote' : 'potes'})</span>
                <span>{formatPrice(draftTotal)}</span>
              </Box>
            </Card>
          )}

          {items.length > 0 && (
            <Alert
              severity="info"
              sx={{ mt: 3 }}
              action={
                <Button size="small" onClick={() => setStep(LAST)}>
                  Ir a {STEPS[LAST].toLowerCase()}
                </Button>
              }
            >
              Ya tienes {count} {count === 1 ? 'pote' : 'potes'} en tu pedido.
            </Alert>
          )}
        </Box>
      )}

      {step === FLAVORS && draft[cur] && (() => {
        const d = draft[cur]
        const p = presOf(d)
        const picked = flavorsBy[d.uid] ?? []
        const lastOne = cur === draft.length - 1
        return (
          <Box>
            {storeBar}
            {draft.length > 1 && (
              <>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  Pote {cur + 1} de {draft.length}
                </Typography>
                <LinearProgress variant="determinate" value={((cur + 1) / draft.length) * 100} sx={{ mb: 2, borderRadius: 1 }} />
              </>
            )}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Sabores de tu {labelOf(d).toLowerCase()}
              </Typography>
              <Chip label={`${picked.length} de ${p.maxFlavors}`} color={picked.length >= p.maxFlavors ? 'primary' : 'default'} />
            </Box>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              {p.ml} ml · {flavorsLabel(p.maxFlavors)}
            </Typography>
            <Alert
              severity="info"
              icon={false}
              sx={{ mb: 2.5, bgcolor: '#e8f1fa', color: '#1f4a78', border: 1, borderColor: '#A9C9E8', '& .MuiAlert-message': { width: '100%' } }}
            >
              <Typography sx={{ fontWeight: 700, mb: 0.5 }}>Elige los sabores de cada pote</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Te mostramos tus potes de uno en uno: marca los sabores que quieras y pulsa <strong>"Siguiente"</strong>. En <strong>"Tus potes"</strong> puedes cambiar la cantidad o quitar un pote.
              </Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>
                Si un pote tiene varias unidades (por ejemplo × 3), los sabores que elijas valen para <strong>todas</strong> esas unidades.
                {d.qty > 1 && (
                  <Box component="span" sx={{ display: 'block', mt: 0.5, p: 0.75, borderRadius: 1.5, bgcolor: '#fff', border: 1, borderColor: '#A9C9E8', fontWeight: 700 }}>
                    Estos sabores valen para tus {d.qty} potes.
                  </Box>
                )}
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.25 }}>Sabores que puedes elegir por pote:</Typography>
              <Stack spacing={0.25}>
                {PRESENTATIONS.map((x) => (
                  <Typography key={x.id} variant="body2" sx={{ fontWeight: x.id === p.id ? 700 : 400 }}>
                    {x.name}: hasta {x.maxFlavors} {x.maxFlavors === 1 ? 'sabor' : 'sabores'}
                  </Typography>
                ))}
              </Stack>
            </Alert>
            {flavorGroup(d, p.maxFlavors, 'Sorbettos', 'a base de fruta', SORBETES.filter((f) => available.includes(f)))}
            {flavorGroup(d, p.maxFlavors, 'Gelatos', 'a base de leche', GELATOS.filter((f) => available.includes(f)))}
            <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.5} sx={{ mt: 1, justifyContent: 'center', alignItems: { xs: 'stretch', sm: 'center' } }}>
              {/* Visible en todos los potes: vuelve al paso 1 conservando los potes y sabores ya elegidos. */}
              <Button
                variant="contained"
                size="large"
                disableElevation
                onClick={() => setStep(POTS)}
                sx={{ bgcolor: '#A9C9E8', color: '#1f4a78', '&:hover': { bgcolor: '#8fb7df' } }}
              >
                + Añadir otro pote
              </Button>
              <Button variant="outlined" size="large" onClick={() => (cur === 0 ? setStep(POTS) : setCur(cur - 1))}>
                ← Atrás
              </Button>
              {lastOne ? (
                <Button variant="contained" size="large" onClick={tryAdd} aria-disabled={!ready} sx={{ opacity: ready ? 1 : 0.45, boxShadow: 'none' }}>
                  Agregar y continuar
                </Button>
              ) : (
                <>
                  {/* Con todos los potes ya elegidos (por ejemplo al volver a cambiar un sabor) se puede agregar desde cualquier pote. */}
                  <Button variant={ready ? 'outlined' : 'contained'} size="large" disabled={picked.length === 0} onClick={() => setCur(cur + 1)}>
                    Siguiente →
                  </Button>
                  {ready && (
                    <Button variant="contained" size="large" onClick={() => addCurrent(LAST)}>
                      Agregar y continuar
                    </Button>
                  )}
                </>
              )}
            </Stack>
          </Box>
        )
      })()}

      {step === LAST && (
        <Box>
          {/* Sin titulo propio: cada bloque del formulario ya lo tiene, y asi el resumen queda a la par del primero. */}
          <PickupForm onBack={backFromPickup} onChangeStore={changeStore} onStatusChange={setSendStatus} />
        </Box>
      )}

      {step === POTS && (
        <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 4 }}>
          <Button variant="outlined" size="large" onClick={changeStore}>
            ← Atrás
          </Button>
          <Button variant="contained" size="large" disabled={draft.length === 0} onClick={() => {
            const firstEmpty = draft.findIndex((d) => (flavorsBy[d.uid] ?? []).length === 0)
            setCur(firstEmpty === -1 ? 0 : firstEmpty)
            setStep(FLAVORS)
          }}>
            Siguiente
          </Button>
        </Stack>
      )}
    </>
  )

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 6 }, pb: { xs: 12, md: 6 } }}>
      <Typography variant="h1" sx={{ fontSize: { xs: '2rem', md: '2.6rem' }, mb: 3 }}>
        Arma tu pedido
      </Typography>
      <Stepper activeStep={step} alternativeLabel sx={{ mb: 4 }}>
        {STEPS.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: showAside ? '1fr 340px' : '1fr' }, alignItems: 'start' }}>
        <Box>{content}</Box>
        {wide && showAside && aside}
      </Box>

      {!wide && (
        <Paper
          elevation={8}
          sx={{ position: 'fixed', left: 0, right: 0, bottom: 0, p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}
        >
          {step === STORE ? (
            <>
              <Box sx={{ pl: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">
                  Sede
                </Typography>
                <Typography noWrap sx={{ fontWeight: 700 }}>
                  {findStore(pick)?.name ?? 'Elige una'}
                </Typography>
              </Box>
              <Button variant="contained" disabled={!pick} onClick={confirmStore}>
                Siguiente
              </Button>
            </>
          ) : (
            <>
              <Box sx={{ pl: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {step === LAST ? 'Total' : mobileDraft ? `Tus potes (${unitCount})` : `${count} ${count === 1 ? 'pote' : 'potes'}`}
                </Typography>
                <Typography sx={{ fontWeight: 700 }}>{formatPrice(mobileDraft ? draftTotal : total)}</Typography>
              </Box>
              {step === LAST ? (
                <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                  <Button size="small" onClick={() => setDrawer(true)} disabled={items.length === 0}>
                    Ver pedido
                  </Button>
                  {/* Envia el formulario de PickupForm, que vive en el contenido de la pagina. */}
                  <ConfirmOrderButton status={sendStatus} label="Confirmar" size="md" disabled={items.length === 0} />
                </Stack>
              ) : (
                <Button variant="outlined" onClick={() => setDrawer(true)} disabled={!mobileDraft && items.length === 0}>
                  {mobileDraft ? 'Ver' : 'Ver pedido'}
                </Button>
              )}
            </>
          )}
        </Paper>
      )}
      <Drawer anchor="bottom" open={drawer} onClose={() => setDrawer(false)} slotProps={{ paper: { sx: { borderRadius: '18px 18px 0 0', p: 2, maxHeight: '80vh' } } }}>
        {mobileDraft ? draftSheet : <OrderSummary editable />}
      </Drawer>

      <Dialog open={Boolean(pending)} onClose={() => setPendingStore(null)} fullWidth maxWidth="xs">
        {pending && (
          <>
            <DialogTitle sx={{ fontWeight: 700 }}>{pending.name} no tiene algunos sabores</DialogTitle>
            <DialogContent>
              <Typography sx={{ mb: 1.5 }}>Si cambias de sede, se quitan estos sabores. Tus potes se conservan para que elijas otros.</Typography>
              <Box component="ul" sx={{ m: 0, pl: 2.5, listStyle: 'disc', '& li': { display: 'list-item', mb: 0.5 } }}>
                {(() => {
                  const { inCart, inDraft } = storeConflicts(pending.id)
                  const rows = [
                    ...inDraft.map((d) => ({ key: `d${d.uid}`, name: labelOf(d), gone: missingFlavors(pending.id, flavorsBy[d.uid] ?? []) })),
                    ...inCart.map((l, i) => ({ key: `c${i}`, name: PRESENTATIONS.find((x) => x.id === l.presentationId)!.name, gone: missingFlavors(pending.id, l.flavors) })),
                  ]
                  return rows.map((r) => (
                    <li key={r.key}>
                      <strong>{r.name}</strong>: sin {r.gone.join(', ')}
                    </li>
                  ))
                })()}
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={() => setPendingStore(null)}>Cancelar</Button>
              <Button variant="contained" onClick={() => applyStore(pending.id)}>
                Cambiar sede
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  )
}
