import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { VsInputStrength } from './vuesax/VsInputStrength.tsx'
import type { VsInputStrengthElement } from './vuesax/vs-input-strength.js'

// El componente nace para fondo oscuro: estos son sus colores sobre blanco, parecidos a los demás campos.
const STYLE = {
  '--ctrl-h-lg': '56px',
  '--ctrl-r-lg': '14px',
  '--ctrl-fs-lg': '16px',
  '--inp-text': '#333333',
  '--inp-border': '#c4c4c4',
  '--inp-border-hover': '#333333',
  '--inp-hover-bg': 'rgba(74,138,200,.04)',
  '--inp-placeholder': '#8a919c',
  '--inp-prefix': '#5a6270',
  '--inp-btn': '#5a6270',
  '--inp-btn-hover-bg': 'rgba(74,138,200,.12)',
  '--text-secondary': '#5a6270',
  '--ds-bar-track': '#e3e8ef',
  '--inp-t-danger-hint': '#d32f2f',
  '--inp-t-warn-hint': '#b45309',
  '--inp-t-success-hint': '#17803d',
} as CSSProperties

/** Campo de contraseña nueva: muestra qué tan segura es mientras se escribe. Solo se exige el mínimo de 8 caracteres. */
export default function PasswordField({ id, label, value, error, onChange }: { id: string; label: string; value: string; error?: string; onChange: (value: string) => void }) {
  const [el, setEl] = useState<VsInputStrengthElement | null>(null)
  const changeRef = useRef(onChange)
  changeRef.current = onChange

  useEffect(() => {
    if (!el) return
    const onInput = (e: Event) => {
      const next = (e as CustomEvent<{ value?: string }>).detail?.value
      if (next !== undefined) changeRef.current(next)
    }
    // El campo vive dentro del componente: Enter no envía el formulario por sí solo.
    const onKey = (e: KeyboardEvent) => {
      const inButton = (e.composedPath()[0] as HTMLElement).tagName === 'BUTTON'
      if (e.key === 'Enter' && !inButton) el.closest('form')?.requestSubmit()
    }
    el.addEventListener('input', onInput)
    el.addEventListener('keydown', onKey)
    return () => {
      el.removeEventListener('input', onInput)
      el.removeEventListener('keydown', onKey)
    }
  }, [el])

  return (
    <Box sx={{ gridColumn: { sm: '1 / -1' }, minWidth: 0 }}>
      <VsInputStrength
        ref={setEl}
        id={id}
        label={label}
        placeholder="Crea una contraseña"
        // Sin "value" el componente borra lo escrito al actualizarse.
        value={value}
        minLength={8}
        size="lg"
        radius="rounded"
        color="#4a8ac8"
        tone={error ? 'danger' : 'default'}
        block
        style={STYLE}
      />
      <Typography variant="caption" role={error ? 'alert' : undefined} sx={{ display: 'block', mt: 0.75, mx: 1.75, color: error ? 'error.main' : 'text.secondary' }}>
        {error ?? 'Se exigen 8 caracteres como mínimo. Lo demás la hace más segura.'}
      </Typography>
    </Box>
  )
}
