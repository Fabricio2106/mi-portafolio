import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone'
import { returnTo, useAuth } from '../auth/AuthContext.tsx'
import AuthLayout from '../components/AuthLayout.tsx'
import BirthDateField from '../components/BirthDateField.tsx'
import { adorn, FormSection } from '../components/FormSection.tsx'
import { useNotify } from '../components/Notifier.tsx'
import PasswordField from '../components/PasswordField.tsx'
import { NAME_PATTERN, onlyLetters, onlyPhone, PHONE_PATTERN } from '../lib/inputFilters.ts'

type Field = 'name' | 'lastName' | 'dni' | 'phone' | 'birthDate' | 'email' | 'password'

const today = () => new Date().toISOString().slice(0, 10)

/** Fecha AAAA-MM-DD real, no futura y desde 1900. */
function validBirthDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d && y >= 1900 && value <= today()
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const notify = useNotify()
  const [search] = useSearchParams()
  const volver = returnTo(search)

  const [values, setValues] = useState<Record<Field, string>>({ name: '', lastName: '', dni: '', phone: '', birthDate: '', email: '', password: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [loading, setLoading] = useState(false)

  const set = (field: Field, value: string) => {
    setValues((p) => ({ ...p, [field]: value }))
    setErrors((p) => ({ ...p, [field]: undefined }))
  }

  /** Propiedades comunes de cada campo: valor, cambio, error y un id para poder enfocarlo. */
  const field = (name: Field) => ({
    id: `reg-${name}`,
    value: values[name],
    onChange: (e: { target: { value: string } }) => set(name, e.target.value),
    error: Boolean(errors[name]),
    helperText: errors[name],
  })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (loading) return

    const found: typeof errors = {}
    if (values.name.trim().length < 2 || !NAME_PATTERN.test(values.name.trim())) found.name = 'Escribe tus nombres'
    if (values.lastName.trim().length < 2 || !NAME_PATTERN.test(values.lastName.trim())) found.lastName = 'Escribe tus apellidos'
    if (!/^\d{8}$/.test(values.dni)) found.dni = values.dni ? 'El DNI tiene 8 dígitos' : 'Escribe tu DNI'
    if (!PHONE_PATTERN.test(values.phone)) found.phone = values.phone ? 'El celular debe tener 9 dígitos y empezar con 9' : 'Escribe tu celular'
    if (!values.birthDate) found.birthDate = 'Elige tu fecha de cumpleaños'
    else if (!validBirthDate(values.birthDate)) found.birthDate = 'La fecha no es válida'
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = values.email.trim() ? 'Escribe un correo válido' : 'Escribe tu correo'
    if (values.password.length < 8) found.password = 'Mínimo 8 caracteres'
    setErrors(found)

    const first = (['name', 'lastName', 'dni', 'phone', 'birthDate', 'email', 'password'] as const).find((k) => found[k])
    if (first) {
      notify.error('Completa los campos marcados para crear tu cuenta.', 'Revisa tus datos')
      document.getElementById(`reg-${first}`)?.focus()
      return
    }

    setLoading(true)
    try {
      const created = await register({
        name: values.name.trim(),
        lastName: values.lastName.trim(),
        dni: values.dni,
        phone: values.phone.trim(),
        birthDate: values.birthDate,
        email: values.email.trim(),
        password: values.password,
      })
      // Antes de pedir hay que confirmar el correo con el codigo que se acaba de enviar.
      navigate(created.emailVerified ? volver : `/verificar?volver=${encodeURIComponent(volver)}`)
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Ocurrió un error. Inténtalo de nuevo.', 'No pudimos crear tu cuenta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      wide
      title="Crear cuenta"
      subtitle="Regístrate para empezar a pedir."
      alt={
        <>
          ¿Ya tienes cuenta? <Link to={`/login${search.get('volver') ? `?volver=${encodeURIComponent(volver)}` : ''}`}>Ingresar</Link>
        </>
      }
    >
      <Box component="form" onSubmit={onSubmit} noValidate sx={{ display: 'grid', gap: 3 }}>
        <FormSection icon={<PersonOutlinedIcon fontSize="small" />} title="Tus datos">
          <TextField
            {...field('name')}
            onChange={(e) => set('name', onlyLetters(e.target.value))}
            label="Nombres"
            autoComplete="given-name"
            slotProps={{ input: adorn(<PersonOutlinedIcon fontSize="small" />) }}
          />
          <TextField
            {...field('lastName')}
            onChange={(e) => set('lastName', onlyLetters(e.target.value))}
            label="Apellidos"
            autoComplete="family-name"
            slotProps={{ input: adorn(<PersonOutlinedIcon fontSize="small" />) }}
          />
          <TextField
            {...field('dni')}
            onChange={(e) => set('dni', e.target.value.replace(/\D/g, '').slice(0, 8))}
            label="DNI"
            slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 8 }, input: adorn(<BadgeOutlinedIcon fontSize="small" />) }}
          />
          <TextField
            {...field('phone')}
            onChange={(e) => set('phone', onlyPhone(e.target.value))}
            label="Celular"
            type="tel"
            autoComplete="tel"
            slotProps={{ htmlInput: { inputMode: 'numeric' }, input: adorn(<PhoneIphoneIcon fontSize="small" />) }}
          />
          <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
            <BirthDateField
              id="reg-birthDate"
              label="Fecha de cumpleaños"
              value={values.birthDate}
              onChange={(v) => set('birthDate', v)}
              error={Boolean(errors.birthDate)}
              helperText={errors.birthDate}
            />
          </Box>
        </FormSection>

        <FormSection icon={<LockOutlinedIcon fontSize="small" />} title="Tu cuenta">
          <TextField
            {...field('email')}
            label="Correo"
            type="email"
            autoComplete="email"
            sx={{ gridColumn: { sm: '1 / -1' } }}
            slotProps={{ input: adorn(<EmailOutlinedIcon fontSize="small" />) }}
          />
          <PasswordField id="reg-password" label="Contraseña" value={values.password} error={errors.password} onChange={(v) => set('password', v)} />
        </FormSection>

        <Button type="submit" variant="contained" size="large" disabled={loading}>
          {loading ? 'Creando…' : 'Crear cuenta'}
        </Button>
      </Box>
    </AuthLayout>
  )
}
