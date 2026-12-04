import { ORDER_STEP } from '../lib/orderFlow.ts'
import Order from './Order.tsx'

/** /checkout abre el flujo de pedido directamente en el ultimo paso (recojo). */
export default function Checkout() {
  return <Order initialStep={ORDER_STEP.PICKUP} />
}
