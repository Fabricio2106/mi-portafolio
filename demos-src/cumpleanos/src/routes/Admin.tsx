import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import QRCode from 'qrcode'
import DateTimePicker from '../components/DateTimePicker'
import { Cake, CalendarDays, Check, Clock, Hourglass, Copy, Download, Gift, LogOut, MapPin, PartyPopper, Pause, FileSpreadsheet, FileText, Pencil, Phone, Play, Plus, Search, Sparkles, Trash2, Users, X } from 'lucide-react'
import { supabase, isAdminEmail, placeLabel, type EventRow, type GuestRow } from '../lib/supabase'

const field =
  'h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-700 focus:bg-white focus:ring-4 focus:ring-blue-700/15'
const card = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/70 sm:p-6'
const ghost =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50'

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

export default function AdminPage() {
  const navigate = useNavigate()
  const [ready, setReady] = useState(false)
  const [events, setEvents] = useState<EventRow[]>([])
  const [sel, setSel] = useState<EventRow | null>(null)
  const [guests, setGuests] = useState<GuestRow[]>([])
  const [q, setQ] = useState('')
  const [qr, setQr] = useState('')
  const [form, setForm] = useState({ name: '', event_date: '', place: '', district: '', age: '' })
  const [editing, setEditing] = useState<EventRow | null>(null)
  const [toDelete, setToDelete] = useState<GuestRow | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [copied, setCopied] = useState(false)
  const [err, setErr] = useState('')
  const [adminMail, setAdminMail] = useState('')

  const link = sel ? `${window.location.origin}${import.meta.env.BASE_URL}r/${sel.id}` : ''

  const loadEvents = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser()
    // Cada administrador ve solo sus propios eventos
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('owner_id', auth.user?.id ?? '')
      .order('created_at', { ascending: false })
    if (error) {
      setErr(error.message)
      return
    }
    const list = (data ?? []) as EventRow[]
    setEvents(list)
    setSel((cur) => list.find((e) => e.id === cur?.id) ?? list[0] ?? null)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!isAdminEmail(data.session?.user.email)) navigate({ to: '/admin/login' })
      else {
        setAdminMail(data.session?.user.email ?? '')
        setReady(true)
        loadEvents()
      }
    })
  }, [navigate, loadEvents])

  const loadGuests = useCallback(async () => {
    if (!sel) {
      setGuests([])
      return
    }
    const { data } = await supabase.from('guests').select('*').eq('event_id', sel.id).order('created_at', { ascending: false })
    setGuests((data ?? []) as GuestRow[])
  }, [sel])

  useEffect(() => {
    loadGuests()
    const t = setInterval(loadGuests, 2500)
    return () => clearInterval(t)
  }, [loadGuests])

  useEffect(() => {
    if (link) QRCode.toDataURL(link, { width: 640, margin: 2, color: { dark: '#1e3a8a', light: '#ffffff' } }).then(setQr)
    else setQr('')
  }, [link])

  const stats = useMemo(() => {
    const today = new Date().toDateString()
    const todayCount = guests.filter((g) => new Date(g.created_at).toDateString() === today).length
    const avg = guests.length ? Math.round(guests.reduce((s, g) => s + g.age, 0) / guests.length) : 0
    return { total: guests.length, todayCount, avg }
  }, [guests])

  const toLocalInput = (iso: string | null) => {
    if (!iso) return ''
    const d = new Date(iso)
    const p = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
  }

  function openNew() {
    setEditing(null)
    setForm({ name: '', event_date: '', place: '', district: '', age: '' })
    setErr('')
    setShowNew(true)
  }

  function openEdit() {
    if (!sel) return
    setEditing(sel)
    setForm({ name: sel.name, event_date: toLocalInput(sel.event_date), place: sel.place ?? '', district: sel.district ?? '', age: sel.birthday_age ? String(sel.birthday_age) : '' })
    setErr('')
    setShowNew(true)
  }

  function closeModal() {
    setShowNew(false)
    setEditing(null)
    setErr('')
  }

  async function saveEvent(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      setErr('Escribe el nombre del cumpleaños.')
      return
    }
    const age = form.age.trim() ? Number(form.age) : null
    if (age !== null && (!Number.isInteger(age) || age < 1 || age > 120)) {
      setErr('La edad que cumple debe estar entre 1 y 120.')
      return
    }
    // Solo se exige fecha futura si es evento nuevo o si se cambió la fecha
    const dateChanged = !editing || form.event_date !== toLocalInput(editing.event_date)
    if (form.event_date && dateChanged && new Date(form.event_date) < new Date()) {
      setErr('La fecha del evento no puede ser anterior a hoy.')
      return
    }
    const payload = {
      name: form.name.trim(),
      event_date: form.event_date ? new Date(form.event_date).toISOString() : null,
      place: form.place.trim() || null,
      district: form.district.trim() || null,
      birthday_age: age,
    }
    const { error } = editing
      ? await supabase.from('events').update(payload).eq('id', editing.id)
      : await supabase.from('events').insert(payload)
    if (error) setErr(error.message)
    else {
      closeModal()
      loadEvents()
    }
  }

  async function toggleActive() {
    if (!sel) return
    await supabase.from('events').update({ active: !sel.active }).eq('id', sel.id)
    loadEvents()
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    const { error } = await supabase.from('guests').delete().eq('id', toDelete.id)
    setDeleting(false)
    if (error) {
      setErr(error.message)
    } else {
      setToDelete(null)
      loadGuests()
    }
  }

  async function copyLink() {
    await navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  function exportCsv() {
    const esc = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`
    const rows = [
      ['Nombre', 'Edad', 'Celular', 'Registrado'],
      ...guests.map((g) => [g.full_name, g.age, g.phone ?? '', new Date(g.created_at).toLocaleString('es-PE')]),
    ]
    const csv = '﻿' + rows.map((r) => r.map(esc).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    a.download = `invitados-${sel?.name ?? 'evento'}.csv`
    a.click()
  }

  async function exportPdf() {
    if (!sel) return
    // Se carga solo al exportar, para no hacer más pesada la app
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const W = doc.internal.pageSize.getWidth()
    const H = doc.internal.pageSize.getHeight()
    const M = 40 // margen lateral

    const NAVY: [number, number, number] = [15, 23, 42]
    const BLUE: [number, number, number] = [30, 58, 138]
    const GOLD: [number, number, number] = [251, 191, 36]
    const SLATE: [number, number, number] = [100, 116, 139]
    const LINE: [number, number, number] = [226, 232, 240]

    const d = sel.event_date ? new Date(sel.event_date) : null
    const fecha = d ? d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Sin fecha'
    const hora = d ? d.toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit' }) : '—'
    const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

    // ---- Portada: cabecera azul marino con franja dorada ----
    const HEAD_H = 128
    doc.setFillColor(...NAVY)
    doc.rect(0, 0, W, HEAD_H, 'F')
    doc.setFillColor(...GOLD)
    doc.rect(0, HEAD_H, W, 5, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(...GOLD)
    doc.setCharSpace(2)
    doc.text('LISTA DE INVITADOS', M, 40)
    doc.setCharSpace(0)

    const hasAge = !!sel.birthday_age
    const titleW = W - M * 2 - (hasAge ? 110 : 0)
    doc.setFontSize(26)
    doc.setTextColor(255, 255, 255)
    const titleLines = (doc.splitTextToSize(sel.name, titleW) as string[]).slice(0, 2)
    doc.text(titleLines, M, 72, { lineHeightFactor: 1.15 })

    // Medalla dorada con la edad que cumple (igual que en la invitación)
    if (hasAge) {
      const cx = W - M - 38
      const cy = 64
      doc.setFillColor(...GOLD)
      doc.circle(cx, cy, 38, 'F')
      doc.setDrawColor(255, 255, 255)
      doc.setLineWidth(2.5)
      doc.circle(cx, cy, 38, 'S')
      doc.setTextColor(...NAVY)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(30)
      doc.text(String(sel.birthday_age), cx, cy + 8, { align: 'center' })
      doc.setFontSize(8)
      doc.setCharSpace(1.5)
      doc.text(sel.birthday_age === 1 ? 'AÑO' : 'AÑOS', cx, cy + 22, { align: 'center' })
      doc.setCharSpace(0)
    }

    // ---- Datos del evento: 4 tarjetas en cuadrícula de 2 x 2, con ícono ----
    const boxY = HEAD_H + 26
    const boxH = 54
    const gap = 12
    const boxW = (W - M * 2 - gap) / 2

    type Icono = 'fecha' | 'hora' | 'lugar' | 'invitados'
    const dibujaIcono = (tipo: Icono, cx: number, cy: number) => {
      doc.setDrawColor(255, 255, 255)
      doc.setFillColor(255, 255, 255)
      doc.setLineWidth(1.1)
      doc.setLineCap('round')
      if (tipo === 'fecha') {
        doc.roundedRect(cx - 6, cy - 5, 12, 11, 1.8, 1.8, 'S')
        doc.line(cx - 6, cy - 1.5, cx + 6, cy - 1.5)
        doc.line(cx - 3, cy - 7.5, cx - 3, cy - 3.5)
        doc.line(cx + 3, cy - 7.5, cx + 3, cy - 3.5)
      } else if (tipo === 'hora') {
        doc.circle(cx, cy, 6.5, 'S')
        doc.line(cx, cy, cx, cy - 3.8)
        doc.line(cx, cy, cx + 3, cy + 1.6)
      } else if (tipo === 'lugar') {
        doc.circle(cx, cy - 2, 4.2, 'S')
        doc.line(cx - 3.6, cy + 0.6, cx, cy + 6.8)
        doc.line(cx + 3.6, cy + 0.6, cx, cy + 6.8)
        doc.circle(cx, cy - 2, 1.2, 'F')
      } else {
        doc.circle(cx, cy - 3, 3, 'S')
        doc.roundedRect(cx - 5.5, cy + 1.5, 11, 5.5, 2.6, 2.6, 'S')
      }
      doc.setLineCap('butt')
    }

    const personas = guests.length === 1 ? '1 persona' : `${guests.length} personas`
    const datos: [Icono, string, string][] = [
      ['fecha', 'FECHA', cap(fecha)],
      ['hora', 'HORA', hora],
      ['lugar', 'LUGAR', placeLabel(sel) || 'Sin lugar'],
      ['invitados', 'INVITADOS REGISTRADOS', personas],
    ]
    datos.forEach(([tipo, label, value], i) => {
      const x = M + (i % 2) * (boxW + gap)
      const y = boxY + Math.floor(i / 2) * (boxH + gap)
      // Tarjeta blanca con borde y franja superior azul
      doc.setFillColor(255, 255, 255)
      doc.setDrawColor(...LINE)
      doc.setLineWidth(0.9)
      doc.roundedRect(x, y, boxW, boxH, 10, 10, 'FD')
      doc.setFillColor(...BLUE)
      doc.roundedRect(x + 14, y, 36, 3, 1.5, 1.5, 'F')
      // Ícono en círculo azul marino
      doc.setFillColor(...NAVY)
      doc.circle(x + 14 + 15, y + boxH / 2 + 1, 15, 'F')
      dibujaIcono(tipo, x + 14 + 15, y + boxH / 2 + 1)
      // Texto
      const tx = x + 14 + 30 + 12
      const avail = boxW - (tx - x) - 12
      // El dato intenta caber en una sola línea reduciendo un poco la letra
      doc.setFont('helvetica', 'bold')
      let size = 12
      doc.setFontSize(size)
      while (size > 9.5 && doc.getTextWidth(value) > avail) {
        size -= 0.5
        doc.setFontSize(size)
      }
      const dosLineas = doc.getTextWidth(value) > avail

      doc.setFontSize(7.5)
      doc.setTextColor(...SLATE)
      doc.setCharSpace(1)
      doc.text(label, tx, y + (dosLineas ? 17 : 22))
      doc.setCharSpace(0)

      doc.setTextColor(...NAVY)
      if (dosLineas) {
        // Dato muy largo (por ejemplo una dirección): dos líneas bien centradas
        doc.setFontSize(10.5)
        const lines = (doc.splitTextToSize(value, avail) as string[]).slice(0, 2)
        doc.text(lines, tx, y + 31, { lineHeightFactor: 1.2 })
      } else {
        doc.setFontSize(size)
        doc.text(value, tx, y + 38)
      }
    })

    // ---- Tabla: solo nombre y edad (el celular queda únicamente en el CSV) ----
    const ordenados = [...guests].sort((a, b) => a.full_name.localeCompare(b.full_name, 'es'))
    autoTable(doc, {
      startY: boxY + boxH * 2 + gap + 30,
      margin: { left: M, right: M, top: 56, bottom: 56 },
      head: [['N.°', 'NOMBRE COMPLETO', 'EDAD', 'ASISTIÓ']],
      body: ordenados.map((g, i) => [String(i + 1), g.full_name, String(g.age), '']),
      theme: 'plain',
      styles: { font: 'helvetica', fontSize: 11, cellPadding: { top: 10, bottom: 10, left: 10, right: 10 }, textColor: NAVY },
      headStyles: { fillColor: BLUE, textColor: 255, fontStyle: 'bold', fontSize: 9, cellPadding: { top: 9, bottom: 9, left: 10, right: 10 } },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 46, halign: 'center', textColor: SLATE, fontStyle: 'bold' },
        1: { fontStyle: 'bold' },
        2: { cellWidth: 56, halign: 'center' },
        3: { cellWidth: 70, halign: 'center' },
      },
      didParseCell: (data) => {
        // Títulos de las columnas cortas centrados sobre sus datos
        if (data.section === 'head' && [0, 2, 3].includes(data.column.index)) data.cell.styles.halign = 'center'
      },
      didDrawCell: (data) => {
        if (data.section !== 'body') return
        // Línea fina inferior en cada fila
        doc.setDrawColor(...LINE)
        doc.setLineWidth(0.6)
        doc.line(data.cell.x, data.cell.y + data.cell.height, data.cell.x + data.cell.width, data.cell.y + data.cell.height)
        // Casilla vacía para marcar la asistencia a mano
        if (data.column.index === 3) {
          const size = 15
          doc.setDrawColor(...SLATE)
          doc.setLineWidth(1)
          doc.roundedRect(data.cell.x + (data.cell.width - size) / 2, data.cell.y + (data.cell.height - size) / 2, size, size, 3, 3, 'S')
        }
      },
      // Páginas siguientes: barra superior pequeña con el nombre del evento
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          doc.setFillColor(...NAVY)
          doc.rect(0, 0, W, 34, 'F')
          doc.setFillColor(...GOLD)
          doc.rect(0, 34, W, 2.5, 'F')
          doc.setFont('helvetica', 'bold')
          doc.setFontSize(11)
          doc.setTextColor(255, 255, 255)
          doc.text(sel.name, M, 22)
        }
      },
    })

    // ---- Pie de página en todas las hojas ----
    const total = doc.getNumberOfPages()
    const hoy = new Date().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
    for (let i = 1; i <= total; i++) {
      doc.setPage(i)
      doc.setDrawColor(...LINE)
      doc.setLineWidth(0.8)
      doc.line(M, H - 40, W - M, H - 40)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...SLATE)
      doc.text(`Generado el ${hoy}`, M, H - 24)
      doc.text(`Página ${i} de ${total}`, W - M, H - 24, { align: 'right' })
    }

    const nombre = sel.name.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'evento'
    doc.save(`invitados-${nombre}.pdf`)
  }

  if (!ready)
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-900" />
      </div>
    )

  const shown = guests.filter((g) => `${g.full_name} ${g.phone ?? ''}`.toLowerCase().includes(q.toLowerCase()))
  const evDate = sel?.event_date ? new Date(sel.event_date) : null
  const dateStr = evDate
    ? evDate.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toUpperCase())
    : null
  const dateShort = evDate
    ? evDate.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '').replace(/^./, (c) => c.toUpperCase())
    : null
  const timeStr = evDate ? evDate.toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit' }) : null
  const daysLeft = evDate ? Math.ceil((evDate.getTime() - Date.now()) / 86400000) : null
  const countdown = daysLeft === null ? null : daysLeft <= 0 ? 'Es hoy' : daysLeft === 1 ? 'Mañana' : `${daysLeft} días`

  return (
    <div className="flex min-h-dvh flex-col bg-slate-100 tall:h-dvh tall:overflow-hidden">
      <header className="shrink-0 bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 pb-16 pt-4 text-white">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30"><Cake className="h-5 w-5" /></div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold leading-tight">Panel de asistencia</h1>
              <p className="max-w-[11rem] truncate text-xs text-white/75 sm:max-w-none">{adminMail}</p>
            </div>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold ring-1 ring-white/30 transition hover:bg-white/25"
            onClick={async () => {
              await supabase.auth.signOut()
              navigate({ to: '/admin/login' })
            }}
          >
            <LogOut className="h-4 w-4" /> Salir
          </button>
        </div>
        {sel && (
          <div className="mx-auto mt-4 w-full max-w-[1600px] px-4 lg:px-8">
            <div className="border-t border-white/20 pt-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-white/70">Evento</p>
                  <h2 className="flex flex-wrap items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl">
                    {sel.name}
                    {sel.birthday_age ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 px-3 py-1 text-sm font-semibold text-amber-200 ring-1 ring-amber-300/40">
                        <Gift className="h-4 w-4" /> Cumple {sel.birthday_age} {sel.birthday_age === 1 ? 'año' : 'años'}
                      </span>
                    ) : null}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openEdit}
                  className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25"
                >
                  <Pencil className="h-3.5 w-3.5" /> Editar evento
                </button>
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${sel.active ? 'bg-white/20 text-white ring-1 ring-white/40' : 'bg-red-400/25 text-red-100 ring-1 ring-red-300/40'}`}
                >
                  <span className={`h-2 w-2 rounded-full ${sel.active ? 'bg-lime-300' : 'bg-red-300'}`} />
                  {sel.active ? 'Registro abierto' : 'Registro cerrado'}
                </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                <InfoTile
                  icon={<CalendarDays className="h-5 w-5" />}
                  label="Fecha"
                  value={dateStr ? <><span className="sm:hidden">{dateShort}</span><span className="hidden sm:inline">{dateStr}</span></> : 'Sin fecha'}
                />
                <InfoTile icon={<Clock className="h-5 w-5" />} label="Hora" value={timeStr ?? '—'} />
                <InfoTile icon={<MapPin className="h-5 w-5" />} label="Lugar" value={placeLabel(sel) || 'Sin lugar'} />
                <InfoTile icon={<Hourglass className="h-5 w-5" />} label="Faltan" value={countdown ?? '—'} />
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 mx-auto -mt-12 flex w-full max-w-[1600px] flex-1 flex-col gap-4 px-4 pb-4 tall:min-h-0 lg:px-8">
        {err && <p className="shrink-0 rounded-2xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-100">{err}</p>}

        {sel && (
          <div className="grid shrink-0 grid-cols-3 gap-2.5 sm:gap-3 lg:gap-4">
            <Stat tone="blue" label="Invitados" hint="registrados en total" value={stats.total} icon={<Users className="h-6 w-6" />} />
            <Stat tone="indigo" label="Hoy" hint="nuevos registros" value={stats.todayCount} icon={<Sparkles className="h-6 w-6" />} />
            <Stat tone="sky" label="Edad promedio" hint="años" value={stats.avg || '—'} icon={<Gift className="h-6 w-6" />} />
          </div>
        )}

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 tall:min-h-0 tall:flex-1 lg:grid-cols-5">
          {sel && (
            <section className="flex min-w-0 flex-col rounded-3xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200/70 lg:col-span-2 tall:min-h-0 tall:overflow-y-auto">
              <h3 className="shrink-0 text-sm font-semibold uppercase tracking-wide text-slate-500">Código QR de asistencia</h3>
              <div className="my-3 flex items-center justify-center tall:min-h-0 tall:flex-1">
                <div className="rounded-2xl bg-white p-3 shadow-md ring-1 ring-slate-200 tall:max-h-full">
                  {qr ? (
                    <img src={qr} alt="QR de asistencia" className="aspect-square w-52 sm:w-60 tall:w-auto tall:max-h-[min(40vh,18rem)]" />
                  ) : (
                    <div className="h-52 w-52" />
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                <span className="min-w-0 flex-1 truncate text-left text-xs text-slate-600">{link}</span>
                <button onClick={copyLink} className="shrink-0 rounded-lg bg-gradient-to-r from-slate-900 to-blue-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:from-slate-950 hover:to-blue-950">
                  <span className="inline-flex items-center gap-1">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}{copied ? '¡Copiado!' : 'Copiar'}</span>
                </button>
              </div>
              <div className="mt-3 grid shrink-0 grid-cols-2 gap-2">
                <a className={ghost} href={qr} download="qr-asistencia.png">
                  <Download className="h-4 w-4" /> Descargar QR
                </a>
                <button className={ghost} onClick={toggleActive}>
                  {sel.active ? <><Pause className="h-4 w-4" /> Cerrar registro</> : <><Play className="h-4 w-4" /> Abrir registro</>}
                </button>
              </div>
            </section>
          )}

          <div className={`flex min-w-0 flex-col gap-4 tall:min-h-0 ${sel ? 'lg:col-span-3' : 'md:col-span-2 lg:col-span-5'}`}>
            <section className="shrink-0 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-bold text-slate-900">Eventos</h3>
                <button className={ghost} onClick={openNew}>
                  <Plus className="h-4 w-4" /> Nuevo evento
                </button>
              </div>
              {!events.length && <p className="mt-3 text-sm text-slate-500">Aún no hay eventos. Crea el primero con "Nuevo evento".</p>}
              {events.length > 0 && (
                <div className="mt-3 grid max-h-48 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
                  {events.map((ev) => {
                    const active = ev.id === sel?.id
                    const d = ev.event_date
                      ? new Date(ev.event_date).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
                      : 'Sin fecha'
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSel(ev)}
                        aria-pressed={active}
                        className={`flex w-full min-w-0 items-center gap-3 rounded-2xl border p-3 text-left transition ${
                          active
                            ? 'border-transparent bg-gradient-to-br from-slate-900 to-blue-900 text-white shadow-lg shadow-blue-900/25'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50'
                        }`}
                      >
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? 'bg-white/20' : 'bg-blue-900/10 text-blue-900'}`}>
                          <Cake className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{ev.name}</p>
                          <p className={`flex items-center gap-1.5 text-xs ${active ? 'text-white/75' : 'text-slate-500'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${ev.active ? 'bg-lime-400' : 'bg-red-400'}`} />
                            {d}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>

            {sel && (
              <section className="flex flex-col rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 tall:min-h-0 tall:flex-1">
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold text-slate-900">
                    Invitados <span className="ml-1 rounded-full bg-blue-900/10 px-2.5 py-0.5 text-sm font-semibold text-blue-900">{guests.length}</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={exportPdf}
                      disabled={!guests.length}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 disabled:opacity-50"
                    >
                      <FileText className="h-4 w-4" /> Exportar PDF
                    </button>
                    <button
                      onClick={exportCsv}
                      disabled={!guests.length}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:opacity-50"
                    >
                      <FileSpreadsheet className="h-4 w-4" /> Exportar CSV
                    </button>
                  </div>
                </div>
                <div className="relative mt-3 shrink-0">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input className={`${field} pl-11`} placeholder="Buscar por nombre o celular" value={q} onChange={(e) => setQ(e.target.value)} />
                </div>

                <ul className="mt-2 divide-y divide-slate-100 tall:min-h-0 tall:flex-1 tall:overflow-y-auto">
                  {shown.map((g) => (
                    <li key={g.id} className="flex items-center gap-3 py-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-900 to-blue-800 text-sm font-bold text-white">
                        {initials(g.full_name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{g.full_name}</p>
                        <p className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                          <span>{g.age} años</span>
                          {g.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3 w-3" />{g.phone}</span>}
                        </p>
                      </div>
                      <button
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        onClick={() => setToDelete(g)}
                        aria-label="Eliminar invitado"
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                  {!shown.length && (
                    <li className="py-8 text-center">
                      <PartyPopper className="mx-auto h-10 w-10 text-blue-300" />
                      <p className="mt-2 text-sm text-slate-500">{guests.length ? 'Sin resultados para tu búsqueda.' : 'Todavía no hay invitados registrados.'}</p>
                    </li>
                  )}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>

      {showNew && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <form onSubmit={saveEvent} className="max-h-[calc(100dvh-2rem)] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl ring-1 ring-slate-200 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">{editing ? 'Editar evento' : 'Nuevo evento'}</h3>
              <button type="button" onClick={closeModal} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Cerrar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Nombre del cumpleaños</span>
              <input className={field} placeholder="Ej. Cumpleaños de Eduardo" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
            </label>
            <div>
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Fecha y hora</span>
              <DateTimePicker value={form.event_date} onChange={(v) => setForm({ ...form, event_date: v })} placeholder="Selecciona fecha y hora" />
            </div>
            <label className="block">
              <span className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-slate-700">
                Edad que cumple <span className="text-xs font-normal text-slate-400">opcional</span>
              </span>
              <input
                className={field}
                inputMode="numeric"
                maxLength={3}
                placeholder="Ej. 25"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value.replace(/\D/g, '') })}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Dirección o lugar</span>
              <input className={field} placeholder="Ej. Av. México 1234" value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-baseline justify-between text-sm font-semibold text-slate-700">
                Distrito <span className="text-xs font-normal text-slate-400">opcional</span>
              </span>
              <input className={field} placeholder="Ej. San Borja" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
            </label>
            {err && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <button className="h-12 w-full rounded-xl bg-gradient-to-r from-slate-900 to-blue-900 font-semibold text-white shadow-lg shadow-blue-900/25 transition hover:from-slate-950 hover:to-blue-950">
              {editing ? 'Guardar cambios' : 'Crear evento'}
            </button>
          </form>
        </div>
      )}
      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) setToDelete(null)
          }}
        >
          <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl ring-1 ring-slate-200">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-8 ring-red-50/60">
              <Trash2 className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">¿Eliminar invitado?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Vas a quitar a <span className="font-semibold text-slate-900">{toDelete.full_name}</span> de la lista. Esta acción no se puede deshacer.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setToDelete(null)}
                className="h-11 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-red-700 text-sm font-semibold text-white shadow-md shadow-red-700/25 transition hover:bg-red-800 disabled:opacity-60"
              >
                {deleting ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Trash2 className="h-4 w-4" />}
                {deleting ? 'Eliminando…' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function InfoTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-white/10 p-2.5 ring-1 ring-white/25 backdrop-blur-sm sm:gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/20 sm:h-9 sm:w-9">{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70 sm:text-[11px]">{label}</p>
        <p className="break-words text-[13px] font-semibold leading-snug sm:truncate sm:text-sm">{value}</p>
      </div>
    </div>
  )
}

const tones = {
  blue: { chip: 'from-slate-900 to-blue-900 shadow-blue-900/30', glow: 'bg-blue-900/10', bar: 'from-slate-800 to-blue-900' },
  indigo: { chip: 'from-blue-900 to-blue-700 shadow-blue-800/30', glow: 'bg-blue-700/10', bar: 'from-blue-900 to-blue-600' },
  sky: { chip: 'from-blue-700 to-sky-500 shadow-sky-500/30', glow: 'bg-sky-400/15', bar: 'from-blue-700 to-sky-400' },
} as const

function Stat({
  label,
  hint,
  value,
  icon,
  tone,
}: {
  label: string
  hint: string
  value: number | string
  icon: React.ReactNode
  tone: keyof typeof tones
}) {
  const t = tones[tone]
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-3.5 shadow-md ring-1 ring-slate-200/70 transition hover:-translate-y-0.5 hover:shadow-lg lg:p-4">
      <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${t.glow}`} />
      <div className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${t.bar}`} />
      <div className="relative flex flex-col-reverse items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase leading-tight tracking-wider text-slate-500 sm:text-xs">{label}</p>
          <p className="mt-1 text-2xl font-extrabold leading-none text-slate-900 sm:mt-1.5 sm:text-3xl">{value}</p>
          <p className="mt-1.5 hidden truncate text-xs text-slate-500 sm:block">{hint}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg sm:h-12 sm:w-12 ${t.chip}`}>{icon}</div>
      </div>
    </div>
  )
}
