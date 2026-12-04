import { useState } from 'react'
import { Cake } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import { supabase, isAdminEmail } from '../lib/supabase'

const field =
  'h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-base text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-blue-700 focus:bg-white focus:ring-4 focus:ring-blue-700/15 [&:-webkit-autofill]:[-webkit-text-fill-color:#0f172a] [&:-webkit-autofill]:shadow-[inset_0_0_0_100px_#f8fafc]'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setMsg('')
    const mail = email.trim().toLowerCase()
    if (!isAdminEmail(mail)) {
      setMsg('Ese correo no tiene acceso de administrador.')
      return
    }
    if (!password) {
      setMsg('Escribe tu contraseña.')
      return
    }
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: mail, password })
    setBusy(false)
    if (error) setMsg('Correo o contraseña incorrectos.')
    else navigate({ to: '/admin' })
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-blue-900 p-5">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center text-white">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-3xl shadow-lg ring-1 ring-white/30 backdrop-blur">
            <Cake className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de asistencia</h1>
          <p className="mt-2 text-sm text-white/80">Ingresa para administrar tus invitados</p>
        </div>

        <form onSubmit={submit} className="space-y-5 rounded-3xl bg-white/95 p-7 shadow-2xl ring-1 ring-white/40 backdrop-blur">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Correo</span>
            <div className="relative">
              <svg className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              <input
                className={field}
                type="email"
                autoComplete="email"
                placeholder="admin@demo.test"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Contraseña</span>
            <div className="relative">
              <svg className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="10" width="16" height="10" rx="3" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <input
                className={field + ' pr-20'}
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-900 transition hover:bg-blue-50"
                aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {show ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </label>

          {msg && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700 ring-1 ring-red-100">
              {msg}
            </p>
          )}

          <button
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-blue-900 px-4 py-3 font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:from-slate-950 hover:to-blue-950 disabled:opacity-60"
          >
            {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {busy ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-white/70">Acceso solo para el administrador del evento</p>
      </div>
    </main>
  )
}
