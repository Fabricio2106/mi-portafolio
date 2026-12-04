// Servidor simulado de la demostración: hace en el navegador lo que en el sistema real hace la API
// (cuentas, sabores y pedidos). Reproduce las mismas reglas y mensajes de error, con datos ficticios.
// Todo vive en memoria: no se guarda nada y al recargar la página vuelve a los datos iniciales.
import { PRESENTATIONS, STORE_FLAVORS } from '../data/menu.ts'

export class ErrorHttp extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

type Usuario = {
  id: string
  name: string
  lastName: string
  dni: string
  phone: string
  birthDate: string
  email: string
  password: string
  verificado: boolean
  codigo: string | null
  codigoVence: number
  intentos: number
  codigoEnviado: number
  codigoClave: string | null
  claveVence: number
  clavesIntentos: number
  claveEnviada: number
}

type Item = { id: string; presentationId: string; presentationName: string; ml: number; flavors: string[]; qty: number; unitPrice: number; lineTotal: number }
type Pedido = {
  id: string
  code: string
  userId: string
  mode: 'recojo' | 'delivery'
  status: string
  paymentMethod: 'tienda' | 'online'
  customerName: string
  customerPhone: string
  storeId: string | null
  address: null
  notes: string
  total: number
  items: Item[]
  createdAt: string
}

const SORBETES = ['Berries', 'Maracumango', 'Isla', 'Chirimoya', 'Granadilla']
const GELATOS = ['Cioccolato', 'Nibs', 'Stracciatella', 'Caramelo', 'Pistacchio', 'Nocciola', 'Canela', 'Fior', 'Café', 'Not Oreo']
const SABORES = [...SORBETES.map((name) => ({ name, type: 'sorbete' })), ...GELATOS.map((name) => ({ name, type: 'gelato' }))]

const NOMBRE = /^\p{L}[\p{L}\s'’.-]*$/u
const ahora = () => Date.now()
const hace = (dias: number) => new Date(ahora() - dias * 86_400_000).toISOString()
const id = () => crypto.randomUUID()
const codigo6 = () => String(Math.floor(Math.random() * 1_000_000)).padStart(6, '0')
const CODIGO_PEDIDO = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const codigoPedido = () => `BLU-${Array.from({ length: 6 }, () => CODIGO_PEDIDO[Math.floor(Math.random() * CODIGO_PEDIDO.length)]).join('')}`

const usuarioBase = (p: Partial<Usuario>): Usuario => ({
  id: id(),
  name: '',
  lastName: '',
  dni: '',
  phone: '',
  birthDate: '',
  email: '',
  password: '',
  verificado: false,
  codigo: null,
  codigoVence: 0,
  intentos: 0,
  codigoEnviado: 0,
  codigoClave: null,
  claveVence: 0,
  clavesIntentos: 0,
  claveEnviada: 0,
  ...p,
})

function crearPedido(userId: string, code: string, dias: number, storeId: string, items: [string, string[], number][], estado: string, nombre: string, celular: string): Pedido {
  const lineas: Item[] = items.map(([presentationId, flavors, qty]) => {
    const p = PRESENTATIONS.find((x) => x.id === presentationId)!
    return { id: id(), presentationId, presentationName: p.name, ml: p.ml, flavors, qty, unitPrice: p.price ?? 0, lineTotal: (p.price ?? 0) * qty }
  })
  return {
    id: id(),
    code,
    userId,
    mode: 'recojo',
    status: estado,
    paymentMethod: 'tienda',
    customerName: nombre,
    customerPhone: celular,
    storeId,
    address: null,
    notes: '',
    total: lineas.reduce((s, l) => s + l.lineTotal, 0),
    items: lineas,
    createdAt: hace(dias),
  }
}

export const CORREO_DEMO = 'cliente@demo.test'
export const CLAVE_DEMO = 'demo1234'

const usuarios: Usuario[] = []
const pedidos: Pedido[] = []
const sesiones = new Map<string, string>() // token → id de usuario

function datosIniciales() {
  usuarios.length = 0
  pedidos.length = 0
  sesiones.clear()
  const cliente = usuarioBase({
    name: 'Lucía',
    lastName: 'Ramírez Soto',
    dni: '45678123',
    phone: '987654321',
    birthDate: '1996-04-12',
    email: CORREO_DEMO,
    password: CLAVE_DEMO,
    verificado: true,
  })
  usuarios.push(cliente)
  pedidos.push(
    crearPedido(cliente.id, 'BLU-4K7M2Q', 2, 'barranco', [['mediano', ['Pistacchio', 'Stracciatella'], 1], ['persona', ['Berries'], 2]], 'listo', 'Lucía Ramírez', '987654321'),
    crearPedido(cliente.id, 'BLU-9XH3TD', 15, 'molina', [['grande', ['Cioccolato'], 1]], 'entregado', 'Lucía Ramírez', '987654321'),
  )
}
datosIniciales()

// ---------------------------------------------------------------------------
// El "correo": en la demo no sale ningún correo, así que el código se muestra en un aviso.
function avisoCorreo(para: string, asunto: string, codigo: string) {
  const previo = document.getElementById('demo-correo')
  previo?.remove()
  const caja = document.createElement('div')
  caja.id = 'demo-correo'
  caja.setAttribute('role', 'status')
  caja.style.cssText =
    'position:fixed;z-index:2147483000;right:12px;bottom:12px;max-width:290px;background:#fff;color:#1f2a37;border:1px solid #c7d9ec;border-left:4px solid #4a8ac8;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:12px 14px;font:14px/1.4 "DM Sans",system-ui,sans-serif'
  caja.innerHTML =
    '<div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#4a8ac8;font-weight:700">Correo simulado · demostración</div>' +
    '<div style="margin-top:4px;color:#5a6270;font-size:12.5px"></div>' +
    '<div style="margin-top:6px">Tu código es</div>' +
    '<div style="font-size:26px;letter-spacing:6px;font-weight:800;color:#1f4a78"></div>' +
    '<button type="button" style="position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;cursor:pointer;color:#5a6270" aria-label="Cerrar">×</button>'
  const [, detalle, , numero, cerrar] = Array.from(caja.children) as HTMLElement[]
  detalle.textContent = `Para ${para} — ${asunto}`
  numero.textContent = codigo
  cerrar.addEventListener('click', () => caja.remove())
  document.body.appendChild(caja)
  setTimeout(() => caja.remove(), 120_000)
}

// ---------------------------------------------------------------------------
const publico = (u: Usuario) => ({ id: u.id, name: u.name, lastName: u.lastName, email: u.email, phone: u.phone, emailVerified: u.verificado })
const sesion = (u: Usuario) => {
  const token = `demo-${id()}`
  sesiones.set(token, u.id)
  return { accessToken: token, user: publico(u) }
}
const requerir = (token?: string) => {
  const uid = token ? sesiones.get(token) : undefined
  const u = usuarios.find((x) => x.id === uid)
  if (!u) throw new ErrorHttp('Unauthorized', 401)
  return u
}

function enviarCodigo(u: Usuario) {
  u.codigo = codigo6()
  u.codigoVence = ahora() + 10 * 60_000
  u.intentos = 0
  u.codigoEnviado = ahora()
  avisoCorreo(u.email, 'Confirma tu correo en BLU', u.codigo)
}

function fechaValida(v: string) {
  const [y, m, d] = v.split('-').map(Number)
  const f = new Date(Date.UTC(y, m - 1, d))
  return f.getUTCFullYear() === y && f.getUTCMonth() === m - 1 && f.getUTCDate() === d && y >= 1900 && f.getTime() <= ahora()
}
const esCorreo = (v: unknown) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

type Cuerpo = Record<string, unknown>
const texto = (v: unknown) => (typeof v === 'string' ? v : '')

function validarNombres(n: string, que: string) {
  if (n.length < 2) throw new ErrorHttp(`${que} debe tener al menos 2 caracteres`)
  if (n.length > 60) throw new ErrorHttp(`${que} debe tener como máximo 60 caracteres`)
  if (!NOMBRE.test(n)) throw new ErrorHttp(`${que} solo pueden llevar letras`)
}

const rutas: Record<string, (cuerpo: Cuerpo, token?: string) => unknown> = {
  'POST /auth/register': (b) => {
    const name = texto(b.name).trim()
    const lastName = texto(b.lastName).trim()
    validarNombres(name, 'Los nombres')
    validarNombres(lastName, 'Los apellidos')
    if (!/^\d{8}$/.test(texto(b.dni))) throw new ErrorHttp('El DNI debe tener 8 dígitos')
    if (!/^9\d{8}$/.test(texto(b.phone))) throw new ErrorHttp('El celular debe tener 9 dígitos y empezar con 9')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto(b.birthDate))) throw new ErrorHttp('La fecha de cumpleaños no es válida')
    if (!esCorreo(b.email)) throw new ErrorHttp('email must be an email')
    const clave = texto(b.password)
    if (clave.length < 8) throw new ErrorHttp('password must be longer than or equal to 8 characters')
    const email = texto(b.email).trim().toLowerCase()
    if (usuarios.some((u) => u.email === email)) throw new ErrorHttp('Ya existe una cuenta con ese correo', 409)
    if (usuarios.some((u) => u.dni === texto(b.dni))) throw new ErrorHttp('Ya existe una cuenta con ese DNI', 409)
    if (!fechaValida(texto(b.birthDate))) throw new ErrorHttp('La fecha de cumpleaños no es válida')
    const u = usuarioBase({ name, lastName, dni: texto(b.dni), phone: texto(b.phone), birthDate: texto(b.birthDate), email, password: clave })
    usuarios.push(u)
    enviarCodigo(u)
    return sesion(u)
  },
  'POST /auth/login': (b) => {
    if (!esCorreo(b.email)) throw new ErrorHttp('email must be an email')
    const u = usuarios.find((x) => x.email === texto(b.email).trim().toLowerCase())
    if (!u || u.password !== texto(b.password)) throw new ErrorHttp('Correo o contraseña incorrectos', 401)
    return sesion(u)
  },
  'GET /auth/me': (_b, t) => publico(requerir(t)),
  'GET /auth/profile': (_b, t) => {
    const u = requerir(t)
    return { name: u.name, lastName: u.lastName, email: u.email, phone: u.phone, dniMasked: `•••••${u.dni.slice(-3)}`, birthDate: u.birthDate }
  },
  'PATCH /auth/profile': (b, t) => {
    const u = requerir(t)
    const name = texto(b.name).trim()
    const lastName = texto(b.lastName).trim()
    validarNombres(name, 'Los nombres')
    validarNombres(lastName, 'Los apellidos')
    if (!/^9\d{8}$/.test(texto(b.phone))) throw new ErrorHttp('El celular debe tener 9 dígitos y empezar con 9')
    Object.assign(u, { name, lastName, phone: texto(b.phone) })
    return publico(u)
  },
  'POST /auth/change-password': (b, t) => {
    const u = requerir(t)
    const nueva = texto(b.password)
    if (nueva.length < 8) throw new ErrorHttp('password must be longer than or equal to 8 characters')
    if (u.password !== texto(b.currentPassword)) throw new ErrorHttp('Tu contraseña actual no es correcta')
    if (texto(b.currentPassword) === nueva) throw new ErrorHttp('La contraseña nueva debe ser distinta de la actual')
    u.password = nueva
    u.codigoClave = null
    return { ok: true }
  },
  'POST /auth/verify-email': (b, t) => {
    const u = requerir(t)
    if (!/^\d{6}$/.test(texto(b.code))) throw new ErrorHttp('El código tiene 6 dígitos')
    if (u.verificado) return publico(u)
    if (!u.codigo || u.codigoVence < ahora()) throw new ErrorHttp('El código venció. Pide uno nuevo.')
    if (u.intentos >= 5) throw new ErrorHttp('Demasiados intentos. Pide un código nuevo.')
    if (u.codigo !== texto(b.code)) {
      u.intentos += 1
      throw new ErrorHttp('El código no es correcto')
    }
    Object.assign(u, { verificado: true, codigo: null, intentos: 0 })
    return publico(u)
  },
  'POST /auth/resend-code': (_b, t) => {
    const u = requerir(t)
    if (u.verificado) throw new ErrorHttp('Tu correo ya está confirmado')
    if (ahora() - u.codigoEnviado < 60_000) throw new ErrorHttp('Espera un momento antes de pedir otro código', 429)
    enviarCodigo(u)
    return { sent: true }
  },
  'POST /auth/forgot-password': (b) => {
    if (!esCorreo(b.email)) throw new ErrorHttp('email must be an email')
    const u = usuarios.find((x) => x.email === texto(b.email).trim().toLowerCase())
    if (u && ahora() - u.claveEnviada >= 60_000) {
      u.codigoClave = codigo6()
      u.claveVence = ahora() + 10 * 60_000
      u.clavesIntentos = 0
      u.claveEnviada = ahora()
      avisoCorreo(u.email, 'Código para cambiar la contraseña', u.codigoClave)
    }
    return { sent: true }
  },
  'POST /auth/reset-password': (b) => {
    if (!esCorreo(b.email)) throw new ErrorHttp('email must be an email')
    if (!/^\d{6}$/.test(texto(b.code))) throw new ErrorHttp('El código tiene 6 dígitos')
    if (texto(b.password).length < 8) throw new ErrorHttp('password must be longer than or equal to 8 characters')
    const malo = new ErrorHttp('El código no es correcto o venció')
    const u = usuarios.find((x) => x.email === texto(b.email).trim().toLowerCase())
    if (!u || !u.codigoClave || u.claveVence < ahora()) throw malo
    if (u.clavesIntentos >= 5) throw new ErrorHttp('Demasiados intentos. Pide un código nuevo.')
    if (u.codigoClave !== texto(b.code)) {
      u.clavesIntentos += 1
      throw malo
    }
    Object.assign(u, { password: texto(b.password), codigoClave: null, clavesIntentos: 0, verificado: true })
    return { ok: true }
  },
  'GET /flavors': () => SABORES,
  'GET /orders/mine': (_b, t) => {
    const u = requerir(t)
    return pedidos.filter((p) => p.userId === u.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  'POST /orders': (b, t) => {
    const u = requerir(t)
    if (!u.verificado) throw new ErrorHttp('Confirma tu correo para hacer tu pedido', 403)
    const mode = b.mode
    if (mode !== 'recojo' && mode !== 'delivery') throw new ErrorHttp('mode must be one of the following values: recojo, delivery')
    const nombre = texto(b.customerName).trim()
    if (nombre.length < 2 || !NOMBRE.test(nombre)) throw new ErrorHttp('El nombre solo puede llevar letras')
    if (!/^9\d{8}$/.test(texto(b.customerPhone))) throw new ErrorHttp('El celular debe tener 9 dígitos y empezar con 9')
    if (mode === 'delivery') throw new ErrorHttp('El delivery todavía no está disponible')
    if (b.paymentMethod === 'online') throw new ErrorHttp('El pago en línea todavía no está disponible')
    const storeId = texto(b.storeId)
    if (!storeId) throw new ErrorHttp('Elige la sede de recojo')
    if (!['dasso', 'polo', 'molina', 'barranco'].includes(storeId)) throw new ErrorHttp('storeId must be one of the following values: dasso, polo, molina, barranco')
    const entrada = Array.isArray(b.items) ? (b.items as Cuerpo[]) : []
    if (entrada.length < 1) throw new ErrorHttp('items must contain at least 1 elements')
    const validos = SABORES.map((s) => s.name)
    const delLocal = STORE_FLAVORS[storeId]
    const items: Item[] = entrada.map((it) => {
      const p = PRESENTATIONS.find((x) => x.id === it.presentationId)
      if (!p) throw new ErrorHttp(`Pote desconocido: ${String(it.presentationId)}`)
      const lista = Array.isArray(it.flavors) ? (it.flavors as string[]) : []
      const flavors = [...new Set(lista)]
      if (flavors.length !== lista.length) throw new ErrorHttp('No se puede repetir un sabor en el mismo pote')
      const raro = flavors.find((f) => !validos.includes(f))
      if (raro) throw new ErrorHttp(`Sabor desconocido: ${raro}`)
      const no = delLocal && flavors.find((f) => !delLocal.includes(f))
      if (no) throw new ErrorHttp(`El sabor ${no} no está disponible en la sede elegida`)
      if (flavors.length < 1) throw new ErrorHttp('flavors must contain at least 1 elements')
      if (flavors.length > p.maxFlavors) throw new ErrorHttp(`${p.name} admite hasta ${p.maxFlavors} sabor(es)`)
      const qty = Number(it.qty)
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw new ErrorHttp('qty must not be greater than 20')
      const precio = p.price ?? 0
      return { id: id(), presentationId: p.id, presentationName: p.name, ml: p.ml, flavors, qty, unitPrice: precio, lineTotal: precio * qty }
    })
    const pedido: Pedido = {
      id: id(),
      code: codigoPedido(),
      userId: u.id,
      mode: 'recojo',
      status: 'pendiente',
      paymentMethod: 'tienda',
      customerName: nombre,
      customerPhone: texto(b.customerPhone),
      storeId,
      address: null,
      notes: texto(b.notes).trim(),
      total: items.reduce((s, i) => s + i.lineTotal, 0),
      items,
      createdAt: new Date().toISOString(),
    }
    pedidos.push(pedido)
    return pedido
  },
}

/** Atiende una petición como lo haría la API real (con un pequeño retraso, como una red). */
export async function atender<T>(metodo: string, ruta: string, cuerpo: unknown, token?: string): Promise<T> {
  await new Promise((r) => setTimeout(r, 120 + Math.random() * 180))
  const manejar = rutas[`${metodo} ${ruta}`]
  if (!manejar) throw new ErrorHttp('Not Found', 404)
  return JSON.parse(JSON.stringify(manejar((cuerpo ?? {}) as Cuerpo, token))) as T
}

/** Inicia sesión con una cuenta de prueba sin escribir la contraseña (lo usa el visor del portafolio). */
export function entrarSin(correo: string) {
  const u = usuarios.find((x) => x.email === String(correo).trim().toLowerCase())
  return u ? sesion(u) : null
}

export function reiniciar() {
  datosIniciales()
}
