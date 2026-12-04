import { useEffect, useState } from 'react'
import { useParams } from '@tanstack/react-router'
import {
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Hash,
  Loader2,
  MapPin,
  PartyPopper,
  Phone,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  User,
} from 'lucide-react'
import { supabase, placeLabel, type EventRow } from '../lib/supabase'
import { validateGuest, type GuestInput } from '../lib/validators'

type Status = 'form' | 'ok' | 'dup' | 'error'

const inputCls =
  'h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-700 focus:bg-white focus:ring-4 focus:ring-blue-700/15 [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a] [&:-webkit-autofill]:shadow-[inset_0_0_0_100px_#f8fafc]'

const heroBg = 'bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900'

// Confeti de la portada (posiciones y tiempos fijos para que no cambien al re-renderizar)
const CONFETTI = [
  { left: 4, size: 8, round: false, color: '#fcd34d', dur: 7, delay: 0 },
  { left: 11, size: 7, round: true, color: '#f472b6', dur: 9, delay: 1.5 },
  { left: 18, size: 6, round: false, color: '#7dd3fc', dur: 8, delay: 3 },
  { left: 25, size: 9, round: true, color: '#ffffff', dur: 10, delay: 0.8 },
  { left: 32, size: 7, round: false, color: '#fcd34d', dur: 7.5, delay: 4 },
  { left: 39, size: 6, round: true, color: '#f472b6', dur: 9.5, delay: 2.2 },
  { left: 46, size: 8, round: false, color: '#ffffff', dur: 8.5, delay: 5 },
  { left: 53, size: 7, round: true, color: '#7dd3fc', dur: 7, delay: 1 },
  { left: 60, size: 9, round: false, color: '#f472b6', dur: 10, delay: 3.6 },
  { left: 67, size: 6, round: true, color: '#fcd34d', dur: 8, delay: 0.4 },
  { left: 74, size: 8, round: false, color: '#7dd3fc', dur: 9, delay: 4.6 },
  { left: 81, size: 7, round: true, color: '#ffffff', dur: 7.5, delay: 2.6 },
  { left: 88, size: 6, round: false, color: '#fcd34d', dur: 9, delay: 1.2 },
  { left: 94, size: 8, round: true, color: '#f472b6', dur: 8, delay: 5.4 },
]

export default function RegisterPage() {
  const { eventId } = useParams({ from: '/r/$eventId' })
  const [event, setEvent] = useState<EventRow | null | undefined>(undefined)
  const [v, setV] = useState<GuestInput>({ full_name: '', age: '', phone: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof GuestInput, string>>>({})
  const [status, setStatus] = useState<Status>('form')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase
      .from('events')
      .select('id,name,event_date,place,district,active,birthday_age')
      .eq('id', eventId)
      .maybeSingle()
      .then(({ data }) => setEvent((data as EventRow | null) ?? null))
  }, [eventId])

  const set = (k: keyof GuestInput, val: string) => {
    const clean = k === 'full_name' ? val : val.replace(/\D/g, '')
    setV((p) => ({ ...p, [k]: clean }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validateGuest(v)
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    const { error } = await supabase.from('guests').insert({
      event_id: eventId,
      full_name: v.full_name.trim(),
      age: Number(v.age),
      phone: v.phone || null,
    })
    setBusy(false)
    if (!error) setStatus('ok')
    else if (error.code === '23505') setStatus('dup')
    else setStatus('error')
  }

  if (event === undefined)
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-100">
        <Loader2 className="h-8 w-8 animate-spin text-blue-900" />
      </div>
    )

  // Evento inexistente o con el registro cerrado: se ve igual con o sin sesión de administrador
  if (event === null || !event.active)
    return (
      <main className={`flex min-h-dvh items-center justify-center p-5 ${heroBg}`}>
        <div className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl">
          <IconBadge icon={<TriangleAlert className="h-7 w-7" />} />
          <h1 className="mt-4 text-xl font-bold text-slate-900">{event === null ? 'Evento no disponible' : 'Registro cerrado'}</h1>
          <p className="mt-2 text-slate-600">
            {event === null
              ? 'El enlace no es válido o el evento ya no está disponible. Consulta con quien te invitó.'
              : 'El registro para este evento ya está cerrado. Consulta con quien te invitó.'}
          </p>
        </div>
      </main>
    )

  const d = event.event_date ? new Date(event.event_date) : null
  const dateStr = d
    ? d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase())
    : null
  const timeStr = d ? d.toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit' }) : null

  const calendarUrl = d
    ? (() => {
        const fmt = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, '')
        const end = new Date(d.getTime() + 3 * 3600 * 1000)
        const q = new URLSearchParams({
          action: 'TEMPLATE',
          text: event.name,
          dates: `${fmt(d)}/${fmt(end)}`,
          location: placeLabel(event),
        })
        return `https://calendar.google.com/calendar/render?${q.toString()}`
      })()
    : null

  const first = v.full_name.trim().split(/\s+/)[0]

  // Arma la frase de la invitación según cómo se llame el evento:
  //  "Eduardo"                  -> "al cumpleaños de" + "Eduardo"
  //  "Cumpleaños de Eduardo"    -> "al cumpleaños de" + "Eduardo"
  //  "Mi fiesta de 30"          -> sin frase intermedia, solo el nombre
  const named = event.name.trim().match(/^cumplea(?:ñ|n)os\s+(?:de|del)\s+(.+)$/i)
  const mentionsBirthday = /cumplea/i.test(event.name)
  const who = named ? named[1] : event.name
  const intro = named || !mentionsBirthday ? 'al cumpleaños de' : ''

  return (
    <div className="min-h-dvh bg-slate-100 lg:grid lg:grid-cols-2">
      <header className={`${heroBg} relative overflow-hidden px-5 pb-24 pt-10 text-center text-white md:pb-28 md:pt-16 lg:flex lg:min-h-dvh lg:items-center lg:justify-center lg:py-10`}>
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-blue-300/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-sky-300/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {CONFETTI.map((c, i) => (
            <span
              key={i}
              className="confetti"
              style={{
                left: `${c.left}%`,
                width: c.size,
                height: c.round ? c.size : c.size * 2.2,
                borderRadius: c.round ? '9999px' : '2px',
                background: c.color,
                animationDuration: `${c.dur}s`,
                animationDelay: `${c.delay}s`,
              }}
            />
          ))}
        </div>
        <div className="pointer-events-none absolute left-1/2 top-24 h-56 w-56 -translate-x-1/2 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="relative mx-auto w-full max-w-md md:max-w-2xl">
          <div className="float-slow mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-900 shadow-xl shadow-amber-500/40 ring-4 ring-white/20">
            <PartyPopper className="h-10 w-10" />
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-200 ring-1 ring-white/20">
            <Sparkles className="h-3.5 w-3.5" /> Invitación especial
          </span>
          <h2 className="mt-4 bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-300 bg-clip-text text-4xl font-extrabold leading-tight tracking-tight text-transparent">
            ¡Estás invitado!
          </h2>
          {intro && <p className="mt-2 text-lg font-medium text-white/90">{intro}</p>}
          <h1 className="mt-1 text-5xl font-black leading-[1.05] tracking-tight drop-shadow-lg md:text-6xl xl:text-7xl">{who}</h1>
          {event.birthday_age ? (
            <div className="mt-6 flex flex-col items-center">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-200">¡Cumple!</p>
              <div className="mt-3 flex items-center justify-center gap-4">
                <span className="h-px w-12 bg-gradient-to-r from-transparent to-amber-300/70" />
                <div className="relative">
                  <div className="absolute inset-0 -m-3 rounded-full bg-amber-300/30 blur-xl" />
                  <div className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500 text-slate-900 shadow-xl shadow-amber-500/40 ring-4 ring-white/25">
                    <span className="text-5xl font-black leading-none tracking-tight">{event.birthday_age}</span>
                    <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.25em]">{event.birthday_age === 1 ? 'año' : 'años'}</span>
                  </div>
                </div>
                <span className="h-px w-12 bg-gradient-to-l from-transparent to-amber-300/70" />
              </div>
            </div>
          ) : (
            <div className="mx-auto mt-4 h-1.5 w-20 rounded-full bg-gradient-to-r from-amber-300 to-pink-400" />
          )}
          <p className="mx-auto mt-4 max-w-xs text-base text-white/85">Confirma tu asistencia y prepárate para celebrar con nosotros.</p>

          <div className="mx-auto mt-6 grid max-w-sm gap-2.5 text-left md:max-w-2xl md:grid-cols-3 lg:max-w-sm lg:grid-cols-1 xl:max-w-2xl xl:grid-cols-3">
            {dateStr && <Detail icon={<CalendarDays className="h-5 w-5" />} label="Fecha" value={dateStr} />}
            {timeStr && <Detail icon={<Clock className="h-5 w-5" />} label="Hora" value={timeStr} />}
            {placeLabel(event) && (
              <Detail
                icon={<MapPin className="h-5 w-5" />}
                label="Lugar"
                value={placeLabel(event)}
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeLabel(event))}`}
              />
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 -mt-14 px-4 pb-10 md:-mt-16 lg:mt-0 lg:flex lg:min-h-dvh lg:items-center lg:justify-center lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-md md:max-w-lg">
        {status === 'form' && (
          <form onSubmit={submit} noValidate className="space-y-4 rounded-3xl bg-white p-6 shadow-xl ring-1 ring-slate-200/70">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Confirma tu asistencia</h2>
              <p className="mt-1 text-sm text-slate-500">Completa tus datos para registrarte en la lista de invitados.</p>
            </div>

            <Field label="Nombre completo" icon={<User className="h-5 w-5" />} error={errors.full_name}>
              <input className={inputCls} autoComplete="name" placeholder="Ej. María Pérez López" value={v.full_name} onChange={(e) => set('full_name', e.target.value)} />
            </Field>
            <Field label="Edad" icon={<Hash className="h-5 w-5" />} error={errors.age}>
              <input className={inputCls} inputMode="numeric" maxLength={3} placeholder="Ej. 25" value={v.age} onChange={(e) => set('age', e.target.value)} />
            </Field>
            <Field label="Celular (opcional)" icon={<Phone className="h-5 w-5" />} error={errors.phone} hint="9 dígitos">
              <input className={inputCls} inputMode="numeric" autoComplete="tel" maxLength={9} placeholder="987654321" value={v.phone} onChange={(e) => set('phone', e.target.value)} />
            </Field>

            <button
              disabled={busy}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-900 text-base font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:from-slate-950 hover:to-blue-950 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
              {busy ? 'Enviando…' : 'Confirmar asistencia'}
            </button>

            <p className="flex items-start gap-2 text-xs text-slate-500">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-900" />
              Tus datos solo se usan para la lista de invitados de este evento.
            </p>
          </form>
        )}

        {status === 'ok' && (
          <ResultCard
            icon={<PartyPopper className="h-8 w-8" />}
            title={`¡Listo${first ? ', ' + first : ''}!`}
            text={`Tu asistencia a ${event.name} quedó confirmada. ¡Te esperamos!`}
          >
            {calendarUrl && (
              <a
                href={calendarUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-slate-900 to-blue-900 font-semibold text-white shadow-lg shadow-blue-900/25"
              >
                <CalendarPlus className="h-5 w-5" /> Agregar al calendario
              </a>
            )}
          </ResultCard>
        )}

        {status === 'dup' && (
          <ResultCard
            icon={<CheckCircle2 className="h-8 w-8" />}
            title="Ya estás registrado"
            text="Ya figuras en la lista de invitados. No necesitas hacer nada más."
          />
        )}

        {status === 'error' && (
          <ResultCard icon={<TriangleAlert className="h-8 w-8" />} title="Algo falló" text="No se pudo guardar tu registro. Intenta de nuevo en unos segundos.">
            <button onClick={() => setStatus('form')} className="mt-5 h-12 w-full rounded-2xl bg-gradient-to-r from-slate-900 to-blue-900 font-semibold text-white">
              Volver a intentar
            </button>
          </ResultCard>
        )}
        </div>
      </main>
    </div>
  )
}

function Detail({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const cls = 'flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/25 backdrop-blur-sm'
  const inner = (
    <>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">{label}</p>
        <p className="text-sm font-semibold leading-snug">{value}</p>
        {href && <p className="mt-0.5 text-xs font-medium text-amber-200 underline underline-offset-2">Ver en el mapa</p>}
      </div>
    </>
  )
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={`${cls} transition hover:bg-white/20`}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  )
}

function Field({ label, icon, error, hint, children }: { label: string; icon: React.ReactNode; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-slate-700">
        {label}
        {hint && <span className="text-xs font-normal text-slate-400">{hint}</span>}
      </span>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>
        {children}
      </div>
      {error && <span className="mt-1.5 block text-sm text-red-600">{error}</span>}
    </label>
  )
}

function IconBadge({ icon }: { icon: React.ReactNode }) {
  return <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-900/10 text-blue-900">{icon}</div>
}

function ResultCard({ icon, title, text, children }: { icon: React.ReactNode; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-white p-7 text-center shadow-xl ring-1 ring-slate-200/70">
      <IconBadge icon={icon} />
      <h2 className="mt-4 text-2xl font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-slate-600">{text}</p>
      {children}
    </div>
  )
}
