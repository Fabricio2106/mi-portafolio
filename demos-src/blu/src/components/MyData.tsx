import { useCallback, useEffect, useState, type FormEvent } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined'
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { api, getToken } from '../api.ts'
import { useAuth, type Profile } from '../auth/AuthContext.tsx'
import { BRAND } from '../data/brand.ts'
import { NAME_PATTERN, onlyLetters, onlyPhone, PHONE_PATTERN } from '../lib/inputFilters.ts'
import { adorn, FormSection } from './FormSection.tsx'
import { useNotify } from './Notifier.tsx'
import PasswordField from './PasswordField.tsx'

type Editable = 'name' | 'lastName' | 'phone'
type PassField = 'current' | 'password' | 'confirm'

const birthText = (value: string | null) => (value ? value.split('-').reverse().join('/') : 'Sin registrar')

/** Datos personales y cambio de contraseña. DNI, cumpleaños y correo solo se muestran. */
export default function MyData() {
  const notify = useNotify()
  const { updateProfile, changePassword } = useAuth()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [failed, setFailed] = useState(false)
  const [values, setValues] = useState<Record<Editable, string>>({ name: '', lastName: '', phone: '' })
  const [errors, setErrors] = useState<Partial<Record<Editable, string>>>({})
  const [saving, setSaving] = useState(false)

  const [pass, setPass] = useState<Record<PassField, string>>({ current: '', password: '', confirm: '' })
  const [passErrors, setPassErrors] = useState<Partial<Record<PassField, string>>>({})
  const [show, setShow] = useState(false)
  const [changing, setChanging] = useState(false)

  const fill = (p: Profile) => {
    setProfile(p)
    setValues({ name: p.name, lastName: p.lastName ?? '', phone: onlyPhone(p.phone ?? '') })
  }

  const load = useCallback(() => {
    setFailed(false)
    api<Profile>('/auth/profile', { token: getToken() })
      .then(fill)
      .catch(() => setFailed(true))
  }, [])

  useEffect(load, [load])

  if (failed) {
    return (
      <Card role="alert" sx={{ p: 4, textAlign: 'center' }}>
        <Typography sx={{ mb: 2 }}>No pudimos cargar tus datos.</Typography>
        <Button variant="contained" onClick={load}>
          Reintentar
        </Button>
      </Card>
    )
  }
  if (!profile) {
    return (
      <Box role="status" sx={{ display: 'grid', justifyItems: 'center', gap: 2, py: 6 }}>
        <CircularProgress />
        <Typography color="text.secondary">Cargando tus datos…</Typography>
      </Box>
    )
  }

  const changed = values.name.trim() !== profile.name || values.lastName.trim() !== (profile.lastName ?? '') || values.phone !== (profile.phone ?? '')

  const set = (field: Editable, value: string) => {
    setValues((p) => ({ ...p, [field]: value }))
    setErrors((p) => ({ ...p, [field]: undefined }))
  }
  const setPassword = (field: PassField, value: string) => {
    setPass((p) => ({ ...p, [field]: value }))
    setPassErrors((p) => ({ ...p, [field]: undefined }))
  }

  async function onSave(e: FormEvent) {
    e.preventDefault()
    if (saving || !profile) return
    const found: typeof errors = {}
    if (values.name.trim().length < 2 || !NAME_PATTERN.test(values.name.trim())) found.name = 'Escribe tus nombres'
    if (values.lastName.trim().length < 2 || !NAME_PATTERN.test(values.lastName.trim())) found.lastName = 'Escribe tus apellidos'
    if (!PHONE_PATTERN.test(values.phone)) found.phone = values.phone ? 'El celular debe tener 9 dígitos y empezar con 9' : 'Escribe tu celular'
    setErrors(found)
    const first = (['name', 'lastName', 'phone'] as const).find((k) => found[k])
    if (first) {
      notify.error('Revisa los campos marcados.', 'Revisa tus datos')
      document.getElementById(`profile-${first}`)?.focus()
      return
    }
    setSaving(true)
    try {
      const data = { name: values.name.trim(), lastName: values.lastName.trim(), phone: values.phone }
      await updateProfile(data)
      fill({ ...profile, ...data })
      notify.success('Tus datos quedaron actualizados.', 'Datos guardados')
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Inténtalo de nuevo.', 'No pudimos guardar tus datos')
    } finally {
      setSaving(false)
    }
  }

  async function onChangePassword(e: FormEvent) {
    e.preventDefault()
    if (changing) return
    const found: typeof passErrors = {}
    if (!pass.current) found.current = 'Escribe tu contraseña actual'
    if (pass.password.length < 8) found.password = 'Mínimo 8 caracteres'
    else if (pass.password === pass.current) found.password = 'Debe ser distinta de la actual'
    if (pass.confirm !== pass.password) found.confirm = 'Las contraseñas no coinciden'
    setPassErrors(found)
    const first = (['current', 'password', 'confirm'] as const).find((k) => found[k])
    if (first) {
      notify.error('Revisa los campos marcados.', 'Revisa tu contraseña')
      document.getElementById(`profile-${first}`)?.focus()
      return
    }
    setChanging(true)
    try {
      await changePassword(pass.current, pass.password)
      setPass({ current: '', password: '', confirm: '' })
      notify.success('Usa la nueva la próxima vez que ingreses.', 'Contraseña cambiada')
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Inténtalo de nuevo.', 'No pudimos cambiar tu contraseña')
    } finally {
      setChanging(false)
    }
  }

  const eye = (
    <InputAdornment position="end">
      <IconButton aria-label={show ? 'Ocultar contraseñas' : 'Mostrar contraseñas'} onClick={() => setShow((v) => !v)} edge="end" size="small">
        {show ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
      </IconButton>
    </InputAdornment>
  )
  const field = (name: Editable) => ({
    id: `profile-${name}`,
    value: values[name],
    error: Boolean(errors[name]),
    helperText: errors[name],
  })
  const readOnly = (id: string, label: string, value: string, icon: React.ReactNode) => (
    <TextField id={id} label={label} value={value} disabled slotProps={{ input: adorn(icon) }} />
  )

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Card component="form" onSubmit={onSave} noValidate sx={{ p: { xs: 2, md: 3 }, display: 'grid', gap: 3 }}>
        <FormSection icon={<PersonOutlinedIcon fontSize="small" />} title="Datos personales">
          <TextField {...field('name')} label="Nombres" onChange={(e) => set('name', onlyLetters(e.target.value))} autoComplete="given-name" slotProps={{ input: adorn(<PersonOutlinedIcon fontSize="small" />) }} />
          <TextField {...field('lastName')} label="Apellidos" onChange={(e) => set('lastName', onlyLetters(e.target.value))} autoComplete="family-name" slotProps={{ input: adorn(<PersonOutlinedIcon fontSize="small" />) }} />
          <TextField {...field('phone')} label="Celular" type="tel" onChange={(e) => set('phone', onlyPhone(e.target.value))} autoComplete="tel" slotProps={{ htmlInput: { inputMode: 'numeric' }, input: adorn(<PhoneIphoneIcon fontSize="small" />) }} />
        </FormSection>

        <FormSection icon={<BadgeOutlinedIcon fontSize="small" />} title="Datos de tu cuenta">
          {readOnly('profile-dni', 'DNI', profile.dniMasked ?? 'Sin registrar', <BadgeOutlinedIcon fontSize="small" />)}
          {readOnly('profile-birth', 'Fecha de cumpleaños', birthText(profile.birthDate), <CakeOutlinedIcon fontSize="small" />)}
          <Box sx={{ gridColumn: { sm: '1 / -1' }, display: 'grid', gap: 1 }}>
            {readOnly('profile-email', 'Correo', profile.email, <EmailOutlinedIcon fontSize="small" />)}
            <Typography variant="body2" color="text.secondary">
              Estos datos no se pueden cambiar desde aquí. Si hay un error, escríbenos a <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.
            </Typography>
          </Box>
        </FormSection>

        <Button type="submit" variant="contained" size="large" disabled={!changed || saving} sx={{ justifySelf: { sm: 'end' } }}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </Card>

      <Card component="form" onSubmit={onChangePassword} noValidate sx={{ p: { xs: 2, md: 3 }, display: 'grid', gap: 3 }}>
        <FormSection icon={<LockOutlinedIcon fontSize="small" />} title="Cambiar contraseña" columns={1}>
          <TextField
            id="profile-current"
            label="Contraseña actual"
            type={show ? 'text' : 'password'}
            value={pass.current}
            onChange={(e) => setPassword('current', e.target.value)}
            error={Boolean(passErrors.current)}
            helperText={passErrors.current}
            autoComplete="current-password"
            slotProps={{ input: { ...adorn(<LockOutlinedIcon fontSize="small" />), endAdornment: eye } }}
          />
          <PasswordField id="profile-password" label="Contraseña nueva" value={pass.password} error={passErrors.password} onChange={(v) => setPassword('password', v)} />
          <TextField
            id="profile-confirm"
            label="Repite la contraseña nueva"
            type={show ? 'text' : 'password'}
            value={pass.confirm}
            onChange={(e) => setPassword('confirm', e.target.value)}
            error={Boolean(passErrors.confirm)}
            helperText={passErrors.confirm}
            autoComplete="new-password"
            slotProps={{ input: { ...adorn(<LockOutlinedIcon fontSize="small" />), endAdornment: eye } }}
          />
        </FormSection>
        <Button type="submit" variant="outlined" size="large" disabled={changing} sx={{ justifySelf: { sm: 'end' } }}>
          {changing ? 'Cambiando…' : 'Cambiar contraseña'}
        </Button>
      </Card>
    </Box>
  )
}
