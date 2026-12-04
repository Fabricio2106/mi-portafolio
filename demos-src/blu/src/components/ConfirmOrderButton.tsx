import { VsButtonAsync } from './vuesax/VsButtonAsync.tsx'

export type SendStatus = 'idle' | 'loading' | 'success' | 'error'

/** Botón que confirma el pedido (formulario "pickup-form") y muestra en qué va el envío. */
export default function ConfirmOrderButton({ status, label, size, disabled }: { status: SendStatus; label: string; size: 'md' | 'lg'; disabled: boolean }) {
  return (
    <VsButtonAsync
      state={status}
      label={label}
      loadingLabel="Enviando"
      successLabel="¡Pedido confirmado!"
      errorLabel="Reintentar"
      duration={0}
      size={size}
      radius="pill"
      color="#4a8ac8"
      disabled={disabled}
      onAction={(e) => {
        // El estado lo maneja el formulario. Se envía después, cuando el botón ya terminó de procesar el clic.
        e.preventDefault()
        setTimeout(() => (document.getElementById('pickup-form') as HTMLFormElement | null)?.requestSubmit(), 0)
      }}
    />
  )
}
