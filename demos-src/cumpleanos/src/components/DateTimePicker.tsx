import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

type Props = {
  /** Formato 'YYYY-MM-DDTHH:mm' (hora local) o '' si no hay valor */
  value: string
  onChange: (v: string) => void
  placeholder?: string
}

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DIAS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']
const pad = (n: number) => String(n).padStart(2, '0')

function parse(v: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v)
  if (!m) return null
  return { y: +m[1], mo: +m[2] - 1, d: +m[3], h: +m[4], mi: +m[5] }
}

const selectCls =
  'h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-base font-medium text-slate-900 outline-none transition focus:border-blue-700 focus:bg-white focus:ring-4 focus:ring-blue-700/15'

export default function DateTimePicker({ value, onChange, placeholder = 'Selecciona fecha y hora' }: Props) {
  const parsed = parse(value)
  const today = new Date()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState({ y: parsed?.y ?? today.getFullYear(), m: parsed?.mo ?? today.getMonth() })
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const h24 = parsed?.h ?? 18
  const minute = parsed?.mi ?? 0
  const isPM = h24 >= 12
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12

  function emit(y: number, mo: number, d: number, h: number, mi: number) {
    // Si la fecha y hora ya pasaron, se ajusta a la próxima hora válida (múltiplo de 5 min)
    const now = new Date()
    if (new Date(y, mo, d, h, mi) < now) {
      const next = new Date(Math.ceil(now.getTime() / 300000) * 300000)
      y = next.getFullYear()
      mo = next.getMonth()
      d = next.getDate()
      h = next.getHours()
      mi = next.getMinutes()
    }
    onChange(`${y}-${pad(mo + 1)}-${pad(d)}T${pad(h)}:${pad(mi)}`)
  }

  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const isCurrentMonth = view.y === today.getFullYear() && view.m === today.getMonth()

  function pickDay(d: number) {
    emit(view.y, view.m, d, h24, minute)
  }

  function setTime(h12n: number, mi: number, pm: boolean) {
    const h = (h12n % 12) + (pm ? 12 : 0)
    if (parsed) emit(parsed.y, parsed.mo, parsed.d, h, mi)
    else emit(view.y, view.m, today.getDate(), h, mi)
  }

  function shiftMonth(delta: number) {
    setView((v) => {
      const d = new Date(v.y, v.m + delta, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }

  const first = new Date(view.y, view.m, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(view.y, view.m + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  const label = parsed
    ? new Date(parsed.y, parsed.mo, parsed.d, parsed.h, parsed.mi).toLocaleString('es-PE', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : ''

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 text-left text-base outline-none transition focus:border-blue-700 focus:ring-4 focus:ring-blue-700/15"
      >
        <CalendarDays className="h-5 w-5 shrink-0 text-slate-400" />
        <span className={`truncate capitalize ${label ? 'text-slate-900' : 'text-slate-400'}`}>{label || placeholder}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false)
          }}
        >
        <div className="max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl ring-1 ring-slate-200">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" onClick={() => shiftMonth(-1)} disabled={isCurrentMonth} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent" aria-label="Mes anterior">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <p className="font-semibold text-slate-900">
              {MESES[view.m]} {view.y}
            </p>
            <button type="button" onClick={() => shiftMonth(1)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Mes siguiente">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400">
            {DIAS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (d === null) return <div key={`e${i}`} />
              const selected = parsed && parsed.y === view.y && parsed.mo === view.m && parsed.d === d
              const isToday = today.getFullYear() === view.y && today.getMonth() === view.m && today.getDate() === d
              const past = new Date(view.y, view.m, d) < startOfToday
              return (
                <button
                  key={d}
                  type="button"
                  disabled={past}
                  onClick={() => pickDay(d)}
                  className={`flex h-9 items-center justify-center rounded-xl text-sm font-medium transition sm:h-10 ${
                    past
                      ? 'cursor-not-allowed text-slate-300 line-through'
                      : selected
                      ? 'bg-gradient-to-br from-slate-900 to-blue-900 text-white shadow-md shadow-blue-900/30'
                      : isToday
                        ? 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {d}
                </button>
              )
            })}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Hora</p>
            <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
              <select className={selectCls} value={h12} onChange={(e) => setTime(+e.target.value, minute, isPM)} aria-label="Hora">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h}>
                    {pad(h)}
                  </option>
                ))}
              </select>
              <select className={selectCls} value={minute} onChange={(e) => setTime(h12, +e.target.value, isPM)} aria-label="Minutos">
                {Array.from({ length: 12 }, (_, i) => i * 5).map((m) => (
                  <option key={m} value={m}>
                    {pad(m)}
                  </option>
                ))}
              </select>
              <div className="flex overflow-hidden rounded-xl ring-1 ring-slate-200">
                {[false, true].map((pm) => (
                  <button
                    key={String(pm)}
                    type="button"
                    onClick={() => setTime(h12, minute, pm)}
                    className={`h-11 px-3 text-sm font-semibold transition ${isPM === pm ? 'bg-blue-900 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                  >
                    {pm ? 'PM' : 'AM'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100"
            >
              Borrar
            </button>
            <button
              type="button"
              onClick={() => {
                if (!parsed) pickDay(today.getDate())
                setOpen(false)
              }}
              className="rounded-xl bg-blue-900 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-950"
            >
              Listo
            </button>
          </div>
        </div>
        </div>
      )}
    </div>
  )
}
