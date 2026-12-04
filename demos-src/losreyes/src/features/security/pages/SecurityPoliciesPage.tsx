// features/security/pages/SecurityPoliciesPage.tsx
// Políticas de seguridad de las cuentas (PB27). Solo el administrador.
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Save } from 'lucide-react'
import { Button } from '@components/ui/Button'
import { PageHeader, FormSection, Field, FormActions } from '@components/ui/Form'
import { useSecurityPolicies, useUpdateSecurityPolicies } from '@features/security/hooks/useSecurityPolicies'
import { formatDateTime } from '@lib/utils'

// Los mismos límites que valida el backend
const range = (min: number, max: number) =>
  z.coerce.number({ invalid_type_error: 'Escribe un número' })
    .int('Debe ser un número entero')
    .min(min, `El mínimo es ${min}`)
    .max(max, `El máximo es ${max}`)

const schema = z.object({
  minPasswordLength: range(8, 64),
  maxFailedAttempts: range(3, 10),
  lockMinutes:       range(1, 1440),
  sessionHours:      range(1, 720),
})
type FormData = z.infer<typeof schema>

export default function SecurityPoliciesPage() {
  const { data, isLoading, isError } = useSecurityPolicies()
  const update = useUpdateSecurityPolicies()
  const { register, handleSubmit, reset, formState: { errors, isDirty } } =
    useForm<FormData>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (data) reset(data)
  }, [data, reset])

  const input = (error?: { message?: string }) => `field-input ${error ? 'field-input-error' : ''}`

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Políticas de seguridad"
        subtitle="Reglas para las cuentas de todos los usuarios. Se aplican desde que las guardas."
      />

      {isError ? (
        <p role="alert" className="text-sm text-[var(--danger)]">No se pudieron cargar las políticas.</p>
      ) : isLoading || !data ? (
        <div className="section-card"><div className="skeleton h-48 w-full rounded-lg" /></div>
      ) : (
        <form onSubmit={handleSubmit(values => update.mutate(values))} noValidate className="space-y-5 max-w-3xl">
          <FormSection title="Contraseñas" description="Se exige al crear un usuario, al cambiar la contraseña y al restablecerla.">
            <Field label="Largo mínimo (caracteres)" required error={errors.minPasswordLength?.message}
              hint="Entre 8 y 64. Las contraseñas actuales siguen sirviendo.">
              <input type="number" aria-label="Largo mínimo de contraseña" {...register('minPasswordLength')}
                className={input(errors.minPasswordLength)} />
            </Field>
          </FormSection>

          <FormSection title="Intentos fallidos" description="La cuenta se bloquea un tiempo para frenar a quien intenta adivinar la contraseña.">
            <Field label="Intentos permitidos" required error={errors.maxFailedAttempts?.message} hint="Entre 3 y 10 seguidos.">
              <input type="number" aria-label="Intentos permitidos" {...register('maxFailedAttempts')}
                className={input(errors.maxFailedAttempts)} />
            </Field>
            <Field label="Minutos de bloqueo" required error={errors.lockMinutes?.message} hint="Entre 1 y 1440 (24 horas).">
              <input type="number" aria-label="Minutos de bloqueo" {...register('lockMinutes')}
                className={input(errors.lockMinutes)} />
            </Field>
          </FormSection>

          <FormSection title="Sesión" description="Pasado este tiempo desde que ingresó, el usuario debe volver a iniciar sesión.">
            <Field label="Duración de la sesión (horas)" required error={errors.sessionHours?.message}
              hint="Entre 1 y 720 (30 días). 168 horas son 7 días. Si la acortas, también afecta a las sesiones abiertas, incluida la tuya.">
              <input type="number" aria-label="Duración de la sesión" {...register('sessionHours')}
                className={input(errors.sessionHours)} />
            </Field>
          </FormSection>

          <FormActions note={data.updatedAt ? `Último cambio: ${formatDateTime(data.updatedAt)}` : undefined}>
            <Button type="button" variant="secondary" disabled={!isDirty} onClick={() => reset(data)}>
              Descartar
            </Button>
            <Button type="submit" disabled={!isDirty} loading={update.isPending} leftIcon={<Save className="w-4 h-4" />}>
              Guardar políticas
            </Button>
          </FormActions>
        </form>
      )}
    </div>
  )
}
