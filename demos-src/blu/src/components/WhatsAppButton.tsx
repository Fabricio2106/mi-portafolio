import { BRAND } from '../data/brand.ts'
import { WhatsAppIcon } from './icons.tsx'

/** Burbuja flotante de WhatsApp, visible en todas las paginas. */
export default function WhatsAppButton() {
  return (
    <a
      className="wa-float"
      href={BRAND.whatsappOrders}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir a BLU por WhatsApp"
    >
      <span className="wa-bubble">
        ¿Dudas o pedidos especiales?
        <small>Escríbenos por WhatsApp</small>
      </span>
      <span className="wa-icon" aria-hidden="true">
        <WhatsAppIcon />
      </span>
    </a>
  )
}