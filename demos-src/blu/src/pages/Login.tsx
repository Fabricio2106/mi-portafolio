import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import LoginIcon from '@mui/icons-material/Login'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { returnTo, useAuth } from '../auth/AuthContext.tsx'
import AuthLayout from '../components/AuthLayout.tsx'
import { adorn, FormSection } from '../components/FormSection.tsx'
import { useNotify } from '../components/Notifier.tsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const notify = useNotify()
  const [search] = useSearchParams()
  const volver = returnTo(search)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (loading) return

    const found: typeof errors = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = email.trim() ? 'Escribe un correo válido' : 'Escribe tu correo'
    if (!password) found.password = 'Escribe tu contraseña'
    setErrors(found)
    const first = found.email ? 'login-email' : found.password ? 'login-password' : null
    if (first) {
      notify.error('Completa los campos marcados para ingresar.', 'Revisa tus datos')
      document.getElementById(first)?.focus()
      return
    }

    setLoading(true)
    try {
      const user = await login(email.trim(), password)
      // Si todavia no confirmo su correo, primero va a escribir el codigo.
      navigate(user.emailVerified ? volver : `/verificar?volver=${encodeURIComponent(volver)}`)
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Ocurrió un error. Inténtalo de nuevo.', 'No pudimos ingresar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Ingresar"
      subtitle="Entra a tu cuenta de BLU."
      alt={
        <>
          ¿No tienes cuenta? <Link to={`/registro${search.get('volver') ? `?volver=${encodeURIComponent(volver)}` : ''}`}>Crear cuenta</Link>
        </>
      }
    >
      <Box component="form" onSubmit={onSubmit} noValidate sx={{ display: 'grid', gap: 3 }}>
        <FormSection icon={<LockOutlinedIcon fontSize="small" />} title="Tu cuenta" columns={1}>
          <TextField
            id="login-email"
            label="Correo"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setErrors((p) => ({ ...p, email: undefined }))
            }}
            error={Boolean(errors.email)}
            helperText={errors.email}
            autoComplete="email"
            slotProps={{ input: adorn(<EmailOutlinedIcon fontSize="small" />) }}
          />
          <TextField
            id="login-password"
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrors((p) => ({ ...p, password: undefined }))
            }}
            error={Boolean(errors.password)}
            helperText={errors.password}
            autoComplete="current-password"
            slotProps={{
              input: {
                ...adorn(<LockOutlinedIcon fontSize="small" />),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      onClick={() => setShowPassword((v) => !v)}
                      edge="end"
                      size="small"
                    >
                      {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Box sx={{ textAlign: 'right', mt: -1 }}>
            <Link to={`/recuperar${search.get('volver') ? `?volver=${encodeURIComponent(volver)}` : ''}`} style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              ¿Olvidaste tu contraseña?
            </Link>
          </Box>
        </FormSection>

        <Button type="submit" variant="contained" size="large" disabled={loading} startIcon={<LoginIcon />}>
          {loading ? 'Ingresando…' : 'Ingresar'}
        </Button>
      </Box>
    </AuthLayout>
  )
}
