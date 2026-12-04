import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined'
import { ApiError, getToken } from '../api.ts'
import { returnTo, useAuth } from '../auth/AuthContext.tsx'
import AuthLayout from '../components/AuthLayout.tsx'
import { useNotify } from '../components/Notifier.tsx'
import { VsOtpVerify } from '../components/vuesax/VsOtpVerify.tsx'
import type { VsOtpVerifyElement } from '../components/vuesax/vs-otp-verify.js'

const RESEND_SECONDS = 60
// Tiempo para que se vea la confirmación antes de volver a la página anterior.
const SUCCESS_MS = 1400

// El componente nace para fondo oscuro: estos son sus colores sobre blanco.
const OTP_STYLE = {
  '--inp-text': '#1f4a78',
  '--inp-border': '#c7d9ec',
  '--inp-border-hover': '#7fabd8',
  '--inp-hover-bg': 'rgba(74,138,200,.08)',
  '--text-secondary': '#5a6270',
  '--text-muted': '#5a6270',
  '--inp-t-success-rest': '#17803d',
  '--inp-t-success-hint': '#17803d',
  '--inp-t-danger-rest': '#d32f2f',
  '--inp-t-danger-hint': '#d32f2f',
  justifySelf: 'center',
} as CSSProperties

/** Pantalla donde el cliente escribe el codigo de 6 digitos que le llego al correo. */
export default function VerifyEmail() {
  const { user, ready, verifyEmail, resendCode, logout } = useAuth()
  const navigate = useNavigate()
  const notify = useNotify()
  const [search] = useSearchParams()
  const volver = returnTo(search)

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle')
  const [wait, setWait] = useState(0)
  const [otp, setOtp] = useState<VsOtpVerifyElement | null>(null)
  const busy = status === 'verifying' || status === 'success'
  const leave = useRef<ReturnType<typeof setTimeout>>(undefined)
  const verifyRef = useRef<(value: string) => void>(() => {})

  useEffect(() => () => clearTimeout(leave.current), [])

  // El campo avisa cada cambio y cuando se completan los 6 dígitos (ahí se confirma solo).
  useEffect(() => {
    if (!otp) return
    const onInput = (e: Event) => {
      const value = (e as CustomEvent<{ value: string }>).detail?.value
      if (value === undefined) return
      setCode(value)
      if (value) setError('')
    }
    const onComplete = (e: Event) => verifyRef.current((e as CustomEvent<{ value: string }>).detail.value)
    otp.addEventListener('input', onInput)
    otp.addEventListener('complete', onComplete)
    return () => {
      otp.removeEventListener('input', onInput)
      otp.removeEventListener('complete', onComplete)
    }
  }, [otp])

  // Cuenta regresiva para poder pedir otro codigo.
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  if (!ready) return null
  // Sin sesion no hay a quien verificar.
  if (!user && !getToken()) return <Navigate to={`/login?volver=${encodeURIComponent(volver)}`} replace />
  // Recién confirmado se queda un momento en pantalla; si ya lo estaba, sale de una vez.
  if (user?.emailVerified && status === 'idle') return <Navigate to={volver} replace />

  async function verify(value: string) {
    if (busy) return
    if (!/^\d{6}$/.test(value)) {
      setError('Escribe los 6 dígitos del código')
      otp?.focus()
      return
    }
    setError('')
    setStatus('verifying')
    try {
      await verifyEmail(value)
      setStatus('success')
      notify.success('Ya puedes hacer tu pedido.', 'Correo confirmado')
      leave.current = setTimeout(() => navigate(volver, { replace: true }), SUCCESS_MS)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo confirmar el código')
      setStatus('error')
    }
  }
  verifyRef.current = verify

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void verify(code)
  }

  async function onResend() {
    try {
      await resendCode()
      setWait(RESEND_SECONDS)
      setCode('')
      setError('')
      setStatus('idle')
      ;(otp as (VsOtpVerifyElement & { clear: () => void }) | null)?.clear()
      notify.success('Te enviamos un código nuevo a tu correo.', 'Código enviado')
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) setWait(RESEND_SECONDS)
      notify.warning(err instanceof Error ? err.message : 'No se pudo enviar el código', 'No pudimos reenviarlo')
    }
  }

  return (
    <AuthLayout
      title="Confirma tu correo"
      subtitle={user ? `Te enviamos un código de 6 dígitos a ${user.email}. Escríbelo para confirmar que eres tú.` : 'Escribe el código de 6 dígitos que te enviamos.'}
      alt={
        <>
          ¿No es tu correo?{' '}
          <Button
            size="small"
            onClick={() => {
              logout()
              navigate('/registro')
            }}
          >
            Usar otra cuenta
          </Button>
        </>
      }
    >
      <Box component="form" onSubmit={onSubmit} noValidate sx={{ display: 'grid', gap: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 3, bgcolor: '#e8f1fa', color: '#1f4a78' }}>
          <MarkEmailReadOutlinedIcon color="primary" sx={{ fontSize: 34 }} />
          <Typography variant="body2">Revisa tu bandeja de entrada y también la carpeta de spam. El código vence en 10 minutos.</Typography>
        </Box>

        <VsOtpVerify
          ref={setOtp}
          length={6}
          // Sin "value" el componente borra los dígitos cada vez que cambia de estado.
          value={code}
          status={status}
          color="#4a8ac8"
          autofocus
          style={OTP_STYLE}
          // Tras un código errado el campo se limpia solo y vuelve a empezar.
          onStatus={(e) => {
            if (e.detail.status === 'idle') {
              setStatus('idle')
              setCode(String(e.detail.value ?? ''))
            }
          }}
        />
        {error && (
          <Typography role="alert" variant="body2" color="error" sx={{ textAlign: 'center', mt: -1.5 }}>
            {error}
          </Typography>
        )}

        <Button type="submit" variant="contained" size="large" disabled={busy}>
          {status === 'verifying' ? 'Confirmando…' : 'Confirmar correo'}
        </Button>

        <Stack direction="row" sx={{ justifyContent: 'center', alignItems: 'center' }} spacing={1}>
          <Typography variant="body2" color="text.secondary">
            ¿No te llegó?
          </Typography>
          <Button size="small" onClick={onResend} disabled={wait > 0}>
            {wait > 0 ? `Reenviar código (${wait} s)` : 'Reenviar código'}
          </Button>
        </Stack>
      </Box>
    </AuthLayout>
  )
}
