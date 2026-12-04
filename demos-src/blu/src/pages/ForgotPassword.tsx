import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import LockResetIcon from '@mui/icons-material/LockReset'
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined'
import PinOutlinedIcon from '@mui/icons-material/PinOutlined'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { api } from '../api.ts'
import { returnTo } from '../auth/AuthContext.tsx'
import AuthLayout from '../components/AuthLayout.tsx'
import { adorn, FormSection } from '../components/FormSection.tsx'
import { useNotify } from '../components/Notifier.tsx'
import PasswordField from '../components/PasswordField.tsx'

const RESEND_SECONDS = 60

type Errors = Partial<Record<'email' | 'code' | 'password' | 'confirm', string>>

/** Contrasena olvidada: 1) se pide el correo, 2) se escribe el codigo que llego y la contrasena nueva. */
export default function ForgotPassword() {
  const navigate = useNavigate()
  const notify = useNotify()
  const [search] = useSearchParams()
  const volver = returnTo(search)
  const suffix = search.get('volver') ? `?volver=${encodeURIComponent(volver)}` : ''

  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [loading, setLoading] = useState(false)
  const [wait, setWait] = useState(0)

  // Cuenta regresiva para poder pedir otro codigo.
  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  const clear = (field: keyof Errors) => setErrors((p) => ({ ...p, [field]: undefined }))

  async function sendCode(e?: FormEvent) {
    e?.preventDefault()
    if (loading) return
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErrors({ email: email.trim() ? 'Escribe un correo válido' : 'Escribe tu correo' })
      notify.error('Escribe el correo de tu cuenta.', 'Revisa tus datos')
      document.getElementById('forgot-email')?.focus()
      return
    }
    setLoading(true)
    try {
      await api('/auth/forgot-password', { body: { email: email.trim() } })
      setStep('code')
      setWait(RESEND_SECONDS)
      // El mensaje es el mismo exista o no la cuenta: asi nadie puede averiguar quien esta registrado.
      notify.success('Si ese correo tiene una cuenta, te enviamos un código de 6 dígitos.', 'Revisa tu correo')
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Ocurrió un error. Inténtalo de nuevo.', 'No pudimos enviar el código')
    } finally {
      setLoading(false)
    }
  }

  async function onReset(e: FormEvent) {
    e.preventDefault()
    if (loading) return
    const found: Errors = {}
    if (!/^\d{6}$/.test(code)) found.code = 'Escribe los 6 dígitos del código'
    if (password.length < 8) found.password = 'Mínimo 8 caracteres'
    if (confirm !== password) found.confirm = 'Las contraseñas no coinciden'
    setErrors(found)
    const first = (['code', 'password', 'confirm'] as const).find((k) => found[k])
    if (first) {
      notify.error('Completa los campos marcados para cambiar tu contraseña.', 'Revisa tus datos')
      document.getElementById(`forgot-${first}`)?.focus()
      return
    }
    setLoading(true)
    try {
      await api('/auth/reset-password', { body: { email: email.trim(), code, password } })
      notify.success('Ya puedes ingresar con tu contraseña nueva.', 'Contraseña cambiada')
      navigate(`/login${suffix}`, { replace: true })
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Ocurrió un error. Inténtalo de nuevo.', 'No pudimos cambiar tu contraseña')
    } finally {
      setLoading(false)
    }
  }

  const eye = (
    <InputAdornment position="end">
      <IconButton aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShowPassword((v) => !v)} edge="end" size="small">
        {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
      </IconButton>
    </InputAdornment>
  )

  return (
    <AuthLayout
      title="Olvidé mi contraseña"
      subtitle={step === 'email' ? 'Escribe el correo de tu cuenta y te enviamos un código para cambiarla.' : `Escribe el código que te enviamos a ${email.trim()} y elige tu contraseña nueva.`}
      alt={
        <>
          ¿Ya la recordaste? <Link to={`/login${suffix}`}>Ingresar</Link>
        </>
      }
    >
      {step === 'email' ? (
        <Box component="form" onSubmit={sendCode} noValidate sx={{ display: 'grid', gap: 3 }}>
          <FormSection icon={<LockResetIcon fontSize="small" />} title="Tu cuenta" columns={1}>
            <TextField
              id="forgot-email"
              label="Correo"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                clear('email')
              }}
              error={Boolean(errors.email)}
              helperText={errors.email}
              autoComplete="email"
              autoFocus
              slotProps={{ input: adorn(<EmailOutlinedIcon fontSize="small" />) }}
            />
          </FormSection>
          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? 'Enviando…' : 'Enviar código'}
          </Button>
        </Box>
      ) : (
        <Box component="form" onSubmit={onReset} noValidate sx={{ display: 'grid', gap: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: 3, bgcolor: '#e8f1fa', color: '#1f4a78' }}>
            <MarkEmailReadOutlinedIcon color="primary" sx={{ fontSize: 34 }} />
            <Typography variant="body2">Revisa tu bandeja de entrada y también la carpeta de spam. El código vence en 10 minutos.</Typography>
          </Box>

          <FormSection icon={<LockResetIcon fontSize="small" />} title="Cambia tu contraseña" columns={1}>
            <TextField
              id="forgot-code"
              label="Código de 6 dígitos"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                clear('code')
              }}
              error={Boolean(errors.code)}
              helperText={errors.code}
              autoComplete="one-time-code"
              autoFocus
              slotProps={{
                htmlInput: { inputMode: 'numeric', maxLength: 6, style: { letterSpacing: '0.4em', fontWeight: 700 } },
                input: adorn(<PinOutlinedIcon fontSize="small" />),
              }}
            />
            <PasswordField
              id="forgot-password"
              label="Contraseña nueva"
              value={password}
              error={errors.password}
              onChange={(v) => {
                setPassword(v)
                clear('password')
              }}
            />
            <TextField
              id="forgot-confirm"
              label="Repite la contraseña nueva"
              type={showPassword ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value)
                clear('confirm')
              }}
              error={Boolean(errors.confirm)}
              helperText={errors.confirm}
              autoComplete="new-password"
              slotProps={{ input: { ...adorn(<LockOutlinedIcon fontSize="small" />), endAdornment: eye } }}
            />
          </FormSection>

          <Button type="submit" variant="contained" size="large" disabled={loading}>
            {loading ? 'Cambiando…' : 'Cambiar contraseña'}
          </Button>

          <Stack direction="row" sx={{ justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }} spacing={1}>
            <Typography variant="body2" color="text.secondary">
              ¿No te llegó?
            </Typography>
            <Button size="small" onClick={() => sendCode()} disabled={wait > 0 || loading}>
              {wait > 0 ? `Reenviar código (${wait} s)` : 'Reenviar código'}
            </Button>
            <Button
              size="small"
              color="inherit"
              onClick={() => {
                setStep('email')
                setCode('')
                setErrors({})
              }}
            >
              Usar otro correo
            </Button>
          </Stack>
        </Box>
      )}
    </AuthLayout>
  )
}
