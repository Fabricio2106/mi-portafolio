// Servidor simulado de la demostración: responde en el navegador lo que en el sistema real responde la API.
// Es un adaptador de axios, así que el resto de la aplicación no sabe que no hay un servidor detrás.
// Todo vive en memoria: no se guarda nada y al recargar la página vuelve a los datos iniciales.
import { AxiosError, AxiosHeaders, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import type { LoginResponse, PermissionCode, Product, Sale, User, UserStatus } from '@interfaces/api.types'
import {
  CLAVE_DEMO,
  DIA,
  TODOS_LOS_PERMISOS,
  ajustesRespaldo,
  armarVenta,
  auditoria,
  categorias,
  clientes,
  guias,
  hace,
  iso,
  movimientos,
  politicas,
  productos,
  registrar,
  respaldos,
  roles,
  siguienteIdItem,
  siguienteIdMov,
  siguienteIdVenta,
  usuarios,
  vehiculos,
  ventas,
  type UsuarioDemo,
} from './datos'
import { pdfSimple } from './pdf'

class ErrorApi extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}
const malo = (m: string) => new ErrorApi(400, m)
const noEsta = (m: string) => new ErrorApi(404, m)

type Q = Record<string, unknown>
type Peticion = { params: Q; cuerpo: Q; usuario: UsuarioDemo | null; partes: string[] }

const r2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100
const ahora = () => Date.now()
const envolver = <T,>(data: T, message = 'OK') => ({ success: true, message, data, errors: [] as string[], timestamp: iso(ahora()) })
const num = (v: unknown, def = 0) => (v === undefined || v === null || v === '' || Number.isNaN(Number(v)) ? def : Number(v))
const txt = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const minus = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function pagina<T>(lista: T[], q: Q, tamanoPorDefecto = 20) {
  const size = Math.max(1, num(q.size, tamanoPorDefecto))
  const page = Math.max(0, num(q.page, 0))
  const totalElements = lista.length
  const totalPages = Math.max(1, Math.ceil(totalElements / size))
  return { content: lista.slice(page * size, page * size + size), page, size, totalElements, totalPages, first: page === 0, last: page >= totalPages - 1 }
}
function ordenar<T extends Record<string, unknown>>(lista: T[], q: Q, def?: { campo: string; dir: 'asc' | 'desc' }) {
  const campo = txt(q.sortBy) || def?.campo
  if (!campo) return lista
  const dir = (txt(q.sortDir) || def?.dir || 'asc') === 'desc' ? -1 : 1
  return [...lista].sort((a, b) => {
    const x = a[campo]
    const y = b[campo]
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir
    return String(x ?? '').localeCompare(String(y ?? ''), 'es') * dir
  })
}

// ---------------------------------------------------------------------------
// Sesiones: un token por inicio de sesión; vive en memoria.
const sesiones = new Map<string, number>()
let ultimoUsuario: number | null = null

const permisosDe = (u: UsuarioDemo): string[] => (u.role === 'ADMIN' ? TODOS_LOS_PERMISOS.map((p) => p.code) : u.permisos)
function respuestaLogin(u: UsuarioDemo): LoginResponse {
  const token = `demo-${crypto.randomUUID()}`
  sesiones.set(token, u.id)
  ultimoUsuario = u.id
  return { userId: u.id, name: u.name, email: u.email, role: u.role as 'ADMIN' | 'WORKER', avatarUrl: u.avatarUrl ?? null, permissions: permisosDe(u), accessToken: token, expiresIn: politicas.sessionHours * 3600 }
}
/** Inicia sesión con una cuenta de prueba sin escribir la contraseña (lo usa el visor del portafolio). */
export function entrarSin(correo: string): LoginResponse | null {
  const u = usuarios.find((x) => x.email === correo.trim().toLowerCase() && x.status === 'ACTIVE')
  if (!u) return null
  u.lastLogin = iso(ahora())
  registrar(u, 'AUTH', 'LOGIN', 'Inicio de sesión')
  return respuestaLogin(u)
}

const sinClave = (u: UsuarioDemo): User => {
  const { password: _p, permisos: _q, ...resto } = u
  void _p
  void _q
  return resto
}
const exigir = (p: Peticion) => {
  if (!p.usuario) throw new ErrorApi(401, 'Sesión no válida')
  return p.usuario
}
const exigirAdmin = (p: Peticion) => {
  const u = exigir(p)
  if (u.role !== 'ADMIN') throw new ErrorApi(403, 'No tienes permiso para esta acción')
  return u
}
const exigirPermiso = (p: Peticion, permiso: PermissionCode) => {
  const u = exigir(p)
  if (u.role !== 'ADMIN' && !u.permisos.includes(permiso)) throw new ErrorApi(403, 'No tienes permiso para esta acción')
  return u
}

// ---------------------------------------------------------------------------
// Cálculos compartidos
const ventasValidas = () => ventas.filter((v) => v.status === 'COMPLETED')
const diaDe = (iso8601: string) => {
  const f = new Date(iso8601)
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
}
const hoyTexto = () => diaDe(iso(ahora()))
const inicioDia = (d: string) => new Date(`${d}T00:00:00`).getTime()
const finDia = (d: string) => new Date(`${d}T23:59:59.999`).getTime()
const enRango = (fecha: string, desde: string, hasta: string) => {
  const t = Date.parse(fecha)
  return t >= inicioDia(desde) && t <= finDia(hasta)
}
const sumaVentas = (l: Sale[]) => r2(l.reduce((s, v) => s + v.total, 0))
const dias = (desde: string, hasta: string) => {
  const lista: string[] = []
  for (let t = inicioDia(desde); t <= inicioDia(hasta); t += DIA) lista.push(diaDe(iso(t + 3_600_000)))
  return [...new Set(lista)]
}
const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

function topProductos(desde: string, hasta: string, limite: number) {
  const mapa = new Map<number, { productId: number; code: string; name: string; imageUrl: string | null; totalQuantity: number; totalRevenue: number }>()
  for (const v of ventasValidas().filter((x) => enRango(x.saleDate, desde, hasta))) {
    for (const it of v.items) {
      const a = mapa.get(it.productId) ?? { productId: it.productId, code: it.productCode, name: it.productName, imageUrl: null, totalQuantity: 0, totalRevenue: 0 }
      a.totalQuantity += it.quantity
      a.totalRevenue = r2(a.totalRevenue + it.subtotal)
      mapa.set(it.productId, a)
    }
  }
  return [...mapa.values()].sort((a, b) => b.totalQuantity - a.totalQuantity).slice(0, limite)
}
const bajos = () => productos.filter((p) => p.status === 'ACTIVE' && p.stock <= p.minimumStock)

function ajustarStock(p: Product, nuevo: number) {
  p.stock = nuevo
  p.lowStock = p.stock <= p.minimumStock
  p.updatedAt = iso(ahora())
}
function nuevoMovimiento(p: Product, usuario: UsuarioDemo, datos: Partial<(typeof movimientos)[number]> & { type: (typeof movimientos)[number]['type']; quantity: number; antes: number; despues: number }) {
  const { antes, despues, ...resto } = datos
  const m = {
    id: siguienteIdMov(),
    productId: p.id,
    productCode: p.code,
    productName: p.name,
    userId: usuario.id,
    userName: usuario.name,
    saleId: null,
    receiptNumber: null,
    supplier: null,
    stockBefore: antes,
    stockAfter: despues,
    unitCost: null,
    exitReason: null,
    observation: null,
    createdAt: iso(ahora()),
    ...resto,
  }
  movimientos.unshift(m)
  return m
}

// ---------------------------------------------------------------------------
// Rutas
type Manejador = (p: Peticion) => unknown
const rutas: [string, RegExp, Manejador][] = []
const ruta = (metodo: string, patron: string, fn: Manejador) => {
  rutas.push([metodo, new RegExp(`^${patron.replace(/:[a-z]+/gi, '([^/]+)')}$`), fn])
}

// --- Sistema y autenticación
ruta('GET', '/system/status', () => envolver({ maintenance: false }))
ruta('POST', '/auth/login', (p) => {
  const correo = txt(p.cuerpo.email).toLowerCase()
  const u = usuarios.find((x) => x.email === correo)
  if (!u || u.password !== p.cuerpo.password) throw new ErrorApi(401, 'Correo o contraseña incorrectos')
  if (u.status !== 'ACTIVE') throw new ErrorApi(403, 'Tu cuenta está suspendida. Contacta al administrador')
  u.lastLogin = iso(ahora())
  registrar(u, 'AUTH', 'LOGIN', 'Inicio de sesión')
  return respuestaLogin(u)
})
ruta('POST', '/auth/refresh', () => {
  const u = usuarios.find((x) => x.id === ultimoUsuario)
  if (!u) throw new ErrorApi(401, 'Sesión vencida')
  return respuestaLogin(u)
})
ruta('POST', '/auth/logout', () => {
  ultimoUsuario = null
  return envolver(null)
})
ruta('POST', '/auth/forgot-password', () => envolver(null, 'Si el correo existe, enviamos un enlace para cambiar la contraseña'))
ruta('POST', '/auth/reset-password', (p) => {
  if (txt(p.cuerpo.newPassword).length < politicas.minPasswordLength) throw malo(`La contraseña debe tener al menos ${politicas.minPasswordLength} caracteres`)
  return envolver(null, 'Contraseña actualizada')
})
ruta('POST', '/auth/change-password', (p) => {
  const u = exigir(p)
  if (u.password !== p.cuerpo.currentPassword) throw malo('La contraseña actual no es correcta')
  const nueva = txt(p.cuerpo.newPassword)
  if (nueva.length < politicas.minPasswordLength) throw malo(`La contraseña debe tener al menos ${politicas.minPasswordLength} caracteres`)
  u.password = nueva
  return envolver(null, 'Contraseña actualizada')
})
ruta('PUT', '/auth/profile', (p) => {
  const u = exigir(p)
  const nombre = txt(p.cuerpo.name)
  const correo = txt(p.cuerpo.email).toLowerCase()
  if (!nombre) throw malo('El nombre es obligatorio')
  if (usuarios.some((x) => x.id !== u.id && x.email === correo)) throw malo('Ya existe un usuario con ese correo')
  Object.assign(u, { name: nombre, email: correo, updatedAt: iso(ahora()) })
  return { ...respuestaLogin(u) }
})
ruta('POST', '/auth/profile/avatar', () => {
  throw malo('Subir la foto no está disponible en la demostración')
})

// --- Panel
ruta('GET', '/dashboard/summary', () => resumen())
function resumen() {
  const v = ventasValidas()
  const hoy = hoyTexto()
  const semana = diaDe(iso(ahora() - 6 * DIA))
  const mes = diaDe(iso(ahora() - 29 * DIA))
  const deHoy = v.filter((x) => enRango(x.saleDate, hoy, hoy))
  const deSemana = v.filter((x) => enRango(x.saleDate, semana, hoy))
  const deMes = v.filter((x) => enRango(x.saleDate, mes, hoy))
  return {
    todayRevenue: sumaVentas(deHoy),
    weekRevenue: sumaVentas(deSemana),
    monthRevenue: sumaVentas(deMes),
    todaySalesCount: deHoy.length,
    weekSalesCount: deSemana.length,
    monthSalesCount: deMes.length,
    lowStockCount: bajos().length,
    activeProductsCount: productos.filter((p) => p.status === 'ACTIVE').length,
  }
}
const actividad = () => {
  const mes = diaDe(iso(ahora() - 29 * DIA))
  return usuarios
    .map((u) => {
      const suyas = ventasValidas().filter((v) => v.userId === u.id && enRango(v.saleDate, mes, hoyTexto()))
      return { userId: u.id, userName: u.name, userAvatarUrl: null, salesCount: suyas.length, totalRevenue: sumaVentas(suyas) }
    })
    .filter((a) => a.salesCount > 0)
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
}
const masRecientes = (n: number) => [...ventas].sort((a, b) => b.saleDate.localeCompare(a.saleDate)).slice(0, n)
const topDelMes = (n: number) => topProductos(diaDe(iso(ahora() - 29 * DIA)), hoyTexto(), n)
ruta('GET', '/dashboard', () => envolver({ summary: resumen(), topProducts: topDelMes(5), workerActivity: actividad() }))
ruta('GET', '/dashboard/top-products', (p) => envolver(topDelMes(num(p.params.limit, 5))))
ruta('GET', '/dashboard/low-stock', () => envolver(bajos()))
ruta('GET', '/dashboard/recent-sales', (p) => envolver(masRecientes(num(p.params.limit, 10))))
ruta('GET', '/dashboard/recent-movements', (p) => envolver(movimientos.slice(0, num(p.params.limit, 10))))
ruta('GET', '/dashboard/worker-activity', () => envolver(actividad()))
ruta('GET', '/dashboard/daily-revenue', (p) => {
  const n = Math.max(1, num(p.params.days, 7))
  const lista = []
  for (let d = n - 1; d >= 0; d--) {
    const f = diaDe(iso(ahora() - d * DIA))
    const delDia = ventasValidas().filter((v) => enRango(v.saleDate, f, f))
    lista.push({ day: DIAS_CORTOS[new Date(`${f}T12:00:00`).getDay()], date: f, revenue: sumaVentas(delDia), count: delDia.length })
  }
  return envolver(lista)
})
ruta('GET', '/dashboard/warehouse', (p) => {
  const desde = txt(p.params.from) || diaDe(iso(ahora() - 29 * DIA))
  const hasta = txt(p.params.to) || hoyTexto()
  const mov = movimientos.filter((m) => enRango(m.createdAt, desde, hasta))
  const entradas = (l: typeof mov) => l.filter((m) => m.type === 'ENTRY').reduce((s, m) => s + m.quantity, 0)
  const salidas = (l: typeof mov) => l.filter((m) => m.type === 'EXIT' || m.type === 'SALE').reduce((s, m) => s + m.quantity, 0)
  const activos = productos.filter((x) => x.status === 'ACTIVE')
  const movidos = new Map<number, { productId: number; code: string; name: string; entries: number; exits: number; quantity: number }>()
  for (const m of mov) {
    const a = movidos.get(m.productId) ?? { productId: m.productId, code: m.productCode, name: m.productName, entries: 0, exits: 0, quantity: 0 }
    if (m.type === 'ENTRY') a.entries += m.quantity
    if (m.type === 'EXIT' || m.type === 'SALE') a.exits += m.quantity
    a.quantity = a.entries + a.exits
    movidos.set(m.productId, a)
  }
  return envolver({
    from: desde,
    to: hasta,
    activeProducts: activos.length,
    criticalCount: bajos().length,
    inventoryValue: r2(activos.reduce((s, x) => s + x.stock * x.costPrice, 0)),
    critical: bajos().map((x) => ({ productId: x.id, code: x.code, name: x.name, stock: x.stock, minimumStock: x.minimumStock, shortage: x.minimumStock - x.stock })),
    totalEntries: entradas(mov),
    totalExits: salidas(mov),
    daily: dias(desde, hasta).map((d) => {
      const delDia = mov.filter((m) => diaDe(m.createdAt) === d)
      return { date: d, entries: entradas(delDia), exits: salidas(delDia) }
    }),
    topMoved: [...movidos.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5),
  })
})

// --- Categorías
const unaCategoria = (id: number) => categorias.find((c) => c.id === id) ?? (() => { throw noEsta('Categoría no encontrada') })()
ruta('GET', '/categories', () => envolver(categorias))
ruta('GET', '/categories/active', () => envolver(categorias.filter((c) => c.active)))
ruta('GET', '/categories/:id', (p) => envolver(unaCategoria(num(p.partes[0]))))
ruta('POST', '/categories', (p) => {
  const u = exigirPermiso(p, 'MANAGE_CATEGORIES')
  const name = txt(p.cuerpo.name)
  if (!name) throw malo('El nombre es obligatorio')
  if (categorias.some((c) => minus(c.name) === minus(name))) throw malo('Ya existe una categoría con ese nombre')
  const c = { id: Math.max(0, ...categorias.map((x) => x.id)) + 1, name, description: txt(p.cuerpo.description), active: true, createdAt: iso(ahora()) }
  categorias.push(c)
  registrar(u, 'CATEGORIES', 'CREATE', `Categoría ${name} creada`, String(c.id))
  return envolver(c, 'Categoría creada')
})
ruta('PUT', '/categories/:id', (p) => {
  const u = exigirPermiso(p, 'MANAGE_CATEGORIES')
  const c = unaCategoria(num(p.partes[0]))
  const name = txt(p.cuerpo.name)
  if (!name) throw malo('El nombre es obligatorio')
  if (categorias.some((x) => x.id !== c.id && minus(x.name) === minus(name))) throw malo('Ya existe una categoría con ese nombre')
  Object.assign(c, { name, description: txt(p.cuerpo.description), active: p.cuerpo.active !== false })
  productos.filter((x) => x.categoryId === c.id).forEach((x) => (x.categoryName = name))
  registrar(u, 'CATEGORIES', 'UPDATE', `Categoría ${name} actualizada`, String(c.id))
  return envolver(c, 'Categoría actualizada')
})
ruta('DELETE', '/categories/:id', (p) => {
  const u = exigirPermiso(p, 'MANAGE_CATEGORIES')
  const c = unaCategoria(num(p.partes[0]))
  if (productos.some((x) => x.categoryId === c.id)) throw malo('No se puede eliminar: la categoría tiene productos')
  categorias.splice(categorias.indexOf(c), 1)
  registrar(u, 'CATEGORIES', 'DELETE', `Categoría ${c.name} eliminada`, String(c.id))
  return envolver(null)
})

// --- Vehículos
const unVehiculo = (id: number) => vehiculos.find((v) => v.id === id) ?? (() => { throw noEsta('Vehículo no encontrado') })()
const nombreVehiculo = (v: { brand: string; model: string; year: number; engine?: string }) => `${v.brand} ${v.model} ${v.year}${v.engine ? ` ${v.engine}` : ''}`
ruta('GET', '/vehicles', () => envolver(vehiculos))
ruta('GET', '/vehicles/brands', () => envolver([...new Set(vehiculos.map((v) => v.brand))].sort()))
ruta('GET', '/vehicles/brands/:marca/models', (p) => envolver([...new Set(vehiculos.filter((v) => v.brand === decodeURIComponent(p.partes[0])).map((v) => v.model))].sort()))
ruta('GET', '/vehicles/brand/:marca', (p) => envolver(vehiculos.filter((v) => v.brand === decodeURIComponent(p.partes[0]))))
ruta('GET', '/vehicles/product/:id', (p) => envolver(productos.find((x) => x.id === num(p.partes[0]))?.vehicles ?? []))
ruta('GET', '/vehicles/search', (p) => {
  const b = minus(txt(p.params.q ?? p.params.search ?? p.params.brand))
  return envolver(vehiculos.filter((v) => minus(v.displayName).includes(b)))
})
ruta('GET', '/vehicles/:id', (p) => envolver(unVehiculo(num(p.partes[0]))))
ruta('POST', '/vehicles', (p) => {
  const u = exigir(p)
  const brand = txt(p.cuerpo.brand)
  const model = txt(p.cuerpo.model)
  const year = num(p.cuerpo.year)
  if (!brand || !model) throw malo('La marca y el modelo son obligatorios')
  if (year < 1950 || year > new Date().getFullYear() + 1) throw malo('El año no es válido')
  const engine = txt(p.cuerpo.engine)
  const v = { id: Math.max(0, ...vehiculos.map((x) => x.id)) + 1, brand, model, year, engine, displayName: nombreVehiculo({ brand, model, year, engine }) }
  vehiculos.push(v)
  registrar(u, 'VEHICLES', 'CREATE', `Vehículo ${v.displayName} creado`, String(v.id))
  return envolver(v, 'Vehículo creado')
})
ruta('PUT', '/vehicles/:id', (p) => {
  const u = exigir(p)
  const v = unVehiculo(num(p.partes[0]))
  Object.assign(v, { brand: txt(p.cuerpo.brand) || v.brand, model: txt(p.cuerpo.model) || v.model, year: num(p.cuerpo.year, v.year), engine: p.cuerpo.engine === undefined ? v.engine : txt(p.cuerpo.engine) })
  v.displayName = nombreVehiculo(v)
  productos.forEach((x) => x.vehicles.forEach((y) => y.id === v.id && Object.assign(y, v)))
  registrar(u, 'VEHICLES', 'UPDATE', `Vehículo ${v.displayName} actualizado`, String(v.id))
  return envolver(v, 'Vehículo actualizado')
})
ruta('DELETE', '/vehicles/:id', (p) => {
  const u = exigir(p)
  const v = unVehiculo(num(p.partes[0]))
  vehiculos.splice(vehiculos.indexOf(v), 1)
  productos.forEach((x) => (x.vehicles = x.vehicles.filter((y) => y.id !== v.id)))
  registrar(u, 'VEHICLES', 'DELETE', `Vehículo ${v.displayName} eliminado`, String(v.id))
  return envolver(null)
})

// --- Productos
const unProducto = (id: number) => productos.find((x) => x.id === id) ?? (() => { throw noEsta('Producto no encontrado') })()
const consultaProductos = (q: Q) => {
  const b = minus(txt(q.search))
  let l = productos.filter((x) => !b || minus(`${x.code} ${x.name} ${x.brand}`).includes(b))
  if (q.categoryId) l = l.filter((x) => x.categoryId === num(q.categoryId))
  if (q.status) l = l.filter((x) => x.status === q.status)
  return ordenar(l as unknown as Record<string, unknown>[], q, { campo: 'name', dir: 'asc' }) as unknown as Product[]
}
const vehiculosDe = (ids: unknown) => (Array.isArray(ids) ? ids.map((i) => vehiculos.find((v) => v.id === num(i))).filter((v): v is NonNullable<typeof v> => Boolean(v)) : [])
const margen = (costo: number, venta: number) => (venta ? r2(((venta / 1.18 - costo) / (venta / 1.18)) * 100) : 0)
ruta('GET', '/products', (p) => envolver(pagina(consultaProductos(p.params), p.params)))
ruta('GET', '/products/low-stock', () => envolver(bajos()))
ruta('GET', '/products/code/:codigo', (p) => envolver(productos.find((x) => x.code.toLowerCase() === decodeURIComponent(p.partes[0]).toLowerCase()) ?? (() => { throw noEsta('Producto no encontrado') })()))
ruta('GET', '/products/vehicle/:id', (p) => envolver(pagina(productos.filter((x) => x.vehicles.some((v) => v.id === num(p.partes[0]))), p.params, 100)))
ruta('POST', '/products/upload-image', () => {
  throw malo('Subir imágenes no está disponible en la demostración')
})
ruta('GET', '/products/:id', (p) => envolver(unProducto(num(p.partes[0]))))
ruta('POST', '/products', (p) => {
  const u = exigir(p)
  const code = txt(p.cuerpo.code).toUpperCase()
  const name = txt(p.cuerpo.name)
  if (!code || !name) throw malo('El código y el nombre son obligatorios')
  if (productos.some((x) => x.code === code)) throw malo(`Ya existe un producto con el código ${code}`)
  const categoria = categorias.find((c) => c.id === num(p.cuerpo.categoryId))
  if (!categoria) throw malo('Elige una categoría')
  const costo = num(p.cuerpo.costPrice)
  const venta = num(p.cuerpo.salePrice)
  if (venta <= 0) throw malo('El precio de venta debe ser mayor a 0')
  const stock = Math.max(0, num(p.cuerpo.stock))
  const nuevo: Product = {
    id: Math.max(0, ...productos.map((x) => x.id)) + 1,
    code,
    name,
    description: txt(p.cuerpo.description),
    brand: txt(p.cuerpo.brand),
    categoryId: categoria.id,
    categoryName: categoria.name,
    costPrice: costo,
    salePrice: venta,
    profitMargin: margen(costo, venta),
    stock,
    minimumStock: num(p.cuerpo.minimumStock, 5),
    lowStock: stock <= num(p.cuerpo.minimumStock, 5),
    imageUrl: null,
    status: 'ACTIVE',
    vehicles: vehiculosDe(p.cuerpo.vehicleIds),
    createdAt: iso(ahora()),
    updatedAt: iso(ahora()),
  }
  productos.push(nuevo)
  if (stock > 0) nuevoMovimiento(nuevo, u, { type: 'ENTRY', quantity: stock, antes: 0, despues: stock, observation: 'Stock inicial' })
  registrar(u, 'PRODUCTS', 'CREATE', `Producto ${code} creado`, String(nuevo.id))
  return envolver(nuevo, 'Producto creado')
})
ruta('PUT', '/products/:id', (p) => {
  const u = exigir(p)
  const x = unProducto(num(p.partes[0]))
  const categoria = categorias.find((c) => c.id === num(p.cuerpo.categoryId)) ?? categorias.find((c) => c.id === x.categoryId)!
  const costo = num(p.cuerpo.costPrice, x.costPrice)
  const venta = num(p.cuerpo.salePrice, x.salePrice)
  if (venta <= 0) throw malo('El precio de venta debe ser mayor a 0')
  Object.assign(x, {
    name: txt(p.cuerpo.name) || x.name,
    description: p.cuerpo.description === undefined ? x.description : txt(p.cuerpo.description),
    brand: p.cuerpo.brand === undefined ? x.brand : txt(p.cuerpo.brand),
    categoryId: categoria.id,
    categoryName: categoria.name,
    costPrice: costo,
    salePrice: venta,
    profitMargin: margen(costo, venta),
    minimumStock: num(p.cuerpo.minimumStock, x.minimumStock),
    status: (p.cuerpo.status as Product['status']) ?? x.status,
    vehicles: p.cuerpo.vehicleIds === undefined ? x.vehicles : vehiculosDe(p.cuerpo.vehicleIds),
    updatedAt: iso(ahora()),
  })
  x.lowStock = x.stock <= x.minimumStock
  registrar(u, 'PRODUCTS', 'UPDATE', `Producto ${x.code} actualizado`, String(x.id))
  return envolver(x, 'Producto actualizado')
})
ruta('DELETE', '/products/:id', (p) => {
  const u = exigirPermiso(p, 'DELETE_PRODUCTS')
  const x = unProducto(num(p.partes[0]))
  if (ventas.some((v) => v.items.some((i) => i.productId === x.id))) {
    x.status = 'DISCONTINUED'
    registrar(u, 'PRODUCTS', 'DELETE', `Producto ${x.code} descontinuado (tiene ventas)`, String(x.id))
    return envolver(null, 'El producto tiene ventas: se marcó como descontinuado')
  }
  productos.splice(productos.indexOf(x), 1)
  registrar(u, 'PRODUCTS', 'DELETE', `Producto ${x.code} eliminado`, String(x.id))
  return envolver(null, 'Producto eliminado')
})

// --- Clientes
const unCliente = (id: number) => clientes.find((c) => c.id === id) ?? (() => { throw noEsta('Cliente no encontrado') })()
function validarDocumento(tipo: string, numero: string) {
  if (tipo === 'DNI' && !/^\d{8}$/.test(numero)) throw malo('El DNI debe tener 8 dígitos')
  if (tipo === 'RUC' && !/^(10|20)\d{9}$/.test(numero)) throw malo('El RUC debe tener 11 dígitos y empezar con 10 o 20')
}
ruta('GET', '/customers', (p) => {
  const b = minus(txt(p.params.search))
  const l = clientes.filter((c) => c.active && (!b || minus(`${c.name} ${c.documentNumber} ${c.email ?? ''}`).includes(b)))
  return envolver(pagina(l, p.params))
})
ruta('GET', '/customers/document/:doc', (p) => envolver(clientes.find((c) => c.documentNumber === p.partes[0]) ?? (() => { throw noEsta('Cliente no encontrado') })()))
ruta('GET', '/customers/:id', (p) => envolver(unCliente(num(p.partes[0]))))
ruta('POST', '/customers', (p) => {
  const u = exigir(p)
  const documentType = txt(p.cuerpo.documentType) as 'DNI' | 'RUC' | 'CE' | 'PASSPORT'
  const documentNumber = txt(p.cuerpo.documentNumber)
  const name = txt(p.cuerpo.name)
  if (!name) throw malo('El nombre es obligatorio')
  validarDocumento(documentType, documentNumber)
  if (clientes.some((c) => c.documentNumber === documentNumber)) throw malo('Ya existe un cliente con ese documento')
  const c = { id: Math.max(0, ...clientes.map((x) => x.id)) + 1, documentType, documentNumber, name, email: txt(p.cuerpo.email) || null, phone: txt(p.cuerpo.phone) || null, address: txt(p.cuerpo.address) || null, active: true, createdAt: iso(ahora()) }
  clientes.push(c)
  registrar(u, 'CUSTOMERS', 'CREATE', `Cliente ${name} creado`, String(c.id))
  return envolver(c, 'Cliente creado')
})
ruta('PUT', '/customers/:id', (p) => {
  const u = exigir(p)
  const c = unCliente(num(p.partes[0]))
  const documentType = (txt(p.cuerpo.documentType) || c.documentType) as typeof c.documentType
  const documentNumber = txt(p.cuerpo.documentNumber) || c.documentNumber
  validarDocumento(documentType, documentNumber)
  if (clientes.some((x) => x.id !== c.id && x.documentNumber === documentNumber)) throw malo('Ya existe un cliente con ese documento')
  Object.assign(c, { documentType, documentNumber, name: txt(p.cuerpo.name) || c.name, email: txt(p.cuerpo.email) || null, phone: txt(p.cuerpo.phone) || null, address: txt(p.cuerpo.address) || null })
  registrar(u, 'CUSTOMERS', 'UPDATE', `Cliente ${c.name} actualizado`, String(c.id))
  return envolver(c, 'Cliente actualizado')
})
ruta('DELETE', '/customers/:id', (p) => {
  const u = exigir(p)
  const c = unCliente(num(p.partes[0]))
  c.active = false
  registrar(u, 'CUSTOMERS', 'DELETE', `Cliente ${c.name} desactivado`, String(c.id))
  return envolver(null)
})

// --- Ventas
const unaVenta = (id: number) => ventas.find((v) => v.id === id) ?? (() => { throw noEsta('Venta no encontrada') })()
const porFecha = (a: Sale, b: Sale) => b.saleDate.localeCompare(a.saleDate)
ruta('GET', '/sales/recent', (p) => envolver(masRecientes(num(p.params.limit, 10))))
ruta('GET', '/sales/number/:numero', (p) => envolver(ventas.find((v) => v.saleNumber === p.partes[0]) ?? (() => { throw noEsta('Venta no encontrada') })()))
ruta('GET', '/sales', (p) => {
  const q = p.params
  let l = [...ventas].sort(porFecha)
  if (q.status) l = l.filter((v) => v.status === q.status)
  if (q.customerId) l = l.filter((v) => v.customerId === num(q.customerId))
  if (q.userId) l = l.filter((v) => v.userId === num(q.userId))
  return envolver(pagina(l, q))
})
ruta('GET', '/sales/:id', (p) => envolver(unaVenta(num(p.partes[0]))))
ruta('POST', '/sales', (p) => {
  const u = exigir(p)
  const entrada = Array.isArray(p.cuerpo.items) ? (p.cuerpo.items as Q[]) : []
  if (!entrada.length) throw malo('Agrega al menos un producto a la venta')
  if (!['CASH', 'CARD', 'TRANSFER', 'CREDIT'].includes(txt(p.cuerpo.paymentMethod))) throw malo('Elige un método de pago')
  const cliente = p.cuerpo.customerId ? clientes.find((c) => c.id === num(p.cuerpo.customerId)) : undefined
  if (p.cuerpo.customerId && !cliente) throw malo('Cliente no encontrado')
  const items = entrada.map((e) => {
    const producto = unProducto(num(e.productId))
    const cantidad = num(e.quantity)
    if (!Number.isInteger(cantidad) || cantidad < 1) throw malo('La cantidad debe ser mayor a 0')
    if (producto.status !== 'ACTIVE') throw malo(`El producto ${producto.code} no está activo`)
    if (cantidad > producto.stock) throw malo(`Stock insuficiente de ${producto.name}: quedan ${producto.stock}`)
    return { producto, cantidad, descuento: Math.max(0, num(e.discount)) }
  })
  const id = siguienteIdVenta()
  const venta = armarVenta({ id, clienteId: cliente?.id ?? null, usuario: u, metodo: txt(p.cuerpo.paymentMethod) as Sale['paymentMethod'], items, descuentoGlobal: Math.max(0, num(p.cuerpo.globalDiscount)), notas: txt(p.cuerpo.notes) || null, fecha: ahora() })
  ventas.push(venta)
  for (const i of items) {
    const antes = i.producto.stock
    ajustarStock(i.producto, antes - i.cantidad)
    nuevoMovimiento(i.producto, u, { type: 'SALE', quantity: i.cantidad, antes, despues: antes - i.cantidad, saleId: venta.id, observation: `Venta ${venta.saleNumber}` })
  }
  registrar(u, 'SALES', 'CREATE', `Venta ${venta.saleNumber} registrada por S/ ${venta.total.toFixed(2)}`, String(venta.id))
  return envolver(venta, 'Venta registrada')
})
ruta('PATCH', '/sales/:id', (p) => {
  const u = exigirPermiso(p, 'EDIT_SALES')
  const v = unaVenta(num(p.partes[0]))
  if (v.status !== 'COMPLETED') throw malo('Solo se pueden editar ventas completadas')
  if (p.cuerpo.customerId !== undefined) {
    const c = clientes.find((x) => x.id === num(p.cuerpo.customerId))
    v.customerId = c?.id ?? null
    v.customerName = c?.name ?? null
  }
  if (p.cuerpo.paymentMethod) v.paymentMethod = p.cuerpo.paymentMethod as Sale['paymentMethod']
  if (p.cuerpo.notes !== undefined) v.notes = txt(p.cuerpo.notes) || null
  registrar(u, 'SALES', 'UPDATE', `Venta ${v.saleNumber} editada`, String(v.id))
  return envolver(v, 'Venta actualizada')
})
ruta('POST', '/sales/:id/cancel', (p) => {
  const u = exigirPermiso(p, 'CANCEL_SALES')
  const v = unaVenta(num(p.partes[0]))
  if (v.status !== 'COMPLETED') throw malo('La venta ya está anulada')
  const motivo = txt(p.params.reason)
  if (motivo.length < 3) throw malo('Escribe el motivo de la anulación')
  v.status = 'CANCELLED'
  v.notes = `${v.notes ? `${v.notes} · ` : ''}Anulada: ${motivo}`
  for (const i of v.items) {
    const prod = productos.find((x) => x.id === i.productId)
    if (!prod) continue
    const antes = prod.stock
    ajustarStock(prod, antes + i.quantity)
    nuevoMovimiento(prod, u, { type: 'ADJUSTMENT', quantity: i.quantity, antes, despues: antes + i.quantity, saleId: v.id, observation: `Anulación de la venta ${v.saleNumber}` })
  }
  registrar(u, 'SALES', 'CANCEL', `Venta ${v.saleNumber} anulada: ${motivo}`, String(v.id))
  return envolver(v, 'Venta anulada')
})

// --- Boletas
ruta('GET', '/receipts/:id/pdf', (p) => {
  const v = unaVenta(num(p.partes[0]))
  const lineas = [
    'DE LOS REYES AUTO PARTS (DEMOSTRACION)',
    'Boleta de venta electronica',
    '',
    `Numero: ${v.saleNumber}`,
    `Fecha: ${new Date(v.saleDate).toLocaleString('es-PE')}`,
    `Cliente: ${v.customerName ?? 'Cliente varios'}`,
    `Atendido por: ${v.userName}`,
    '',
    ...v.items.map((i) => `${i.quantity} x ${i.productName}   S/ ${i.subtotal.toFixed(2)}`),
    '',
    `Subtotal: S/ ${v.subtotal.toFixed(2)}`,
    `IGV (18%): S/ ${v.tax.toFixed(2)}`,
    `TOTAL: S/ ${v.total.toFixed(2)}`,
    '',
    'Documento de ejemplo: no tiene validez tributaria.',
  ]
  return pdfSimple(`Boleta ${v.saleNumber}`, lineas)
})
ruta('POST', '/receipts/:id/email', (p) => {
  const v = unaVenta(num(p.partes[0]))
  const c = clientes.find((x) => x.id === v.customerId)
  if (!c?.email) throw malo('El cliente no tiene un correo registrado')
  return envolver(null, `Boleta enviada a ${c.email} (simulado: en la demostración no sale ningún correo)`)
})

// --- Inventario
const unMovimiento = (l: typeof movimientos, q: Q) => {
  let r = l
  if (q.type) r = r.filter((m) => m.type === q.type)
  return r
}
ruta('GET', '/inventory/movements/recent', (p) => envolver(movimientos.slice(0, num(p.params.limit, 10))))
ruta('GET', '/inventory/movements/date-range', (p) => envolver(movimientos.filter((m) => enRango(m.createdAt, txt(p.params.from), txt(p.params.to)))))
ruta('GET', '/inventory/movements/product/:id', (p) => envolver(pagina(movimientos.filter((m) => m.productId === num(p.partes[0])), p.params)))
ruta('GET', '/inventory/movements', (p) => envolver(pagina(unMovimiento(movimientos, p.params), p.params)))
ruta('POST', '/inventory/receipts', (p) => {
  const u = exigir(p)
  const proveedor = txt(p.cuerpo.supplier)
  if (!proveedor) throw malo('El proveedor es obligatorio')
  const entrada = Array.isArray(p.cuerpo.items) ? (p.cuerpo.items as Q[]) : []
  if (!entrada.length) throw malo('Agrega al menos un producto a la guía')
  const numero = `GE-${String(guias.length + 1).padStart(6, '0')}`
  const lineas = entrada.map((e) => {
    const prod = unProducto(num(e.productId))
    const cantidad = num(e.quantity)
    if (!Number.isInteger(cantidad) || cantidad < 1) throw malo('La cantidad debe ser mayor a 0')
    const costo = num(e.unitCost)
    if (costo <= 0) throw malo('El costo unitario debe ser mayor a 0')
    const antes = prod.stock
    ajustarStock(prod, antes + cantidad)
    prod.costPrice = costo
    prod.profitMargin = margen(costo, prod.salePrice)
    return nuevoMovimiento(prod, u, { type: 'ENTRY', quantity: cantidad, antes, despues: antes + cantidad, receiptNumber: numero, supplier: proveedor, unitCost: costo, observation: txt(p.cuerpo.observation) || null })
  })
  const guia = { id: guias.length + 1, receiptNumber: numero, supplier: proveedor, invoiceNumber: txt(p.cuerpo.invoiceNumber) || null, observation: txt(p.cuerpo.observation) || null, userName: u.name, createdAt: iso(ahora()), items: lineas }
  guias.push(guia)
  registrar(u, 'INVENTORY', 'ENTRY', `Guía de entrada ${numero} de ${proveedor}`, String(guia.id))
  return envolver(guia, 'Guía de entrada registrada')
})
ruta('POST', '/inventory/exit', (p) => {
  const u = exigir(p)
  const prod = unProducto(num(p.cuerpo.productId))
  const cantidad = num(p.cuerpo.quantity)
  if (!Number.isInteger(cantidad) || cantidad < 1) throw malo('La cantidad debe ser mayor a 0')
  if (cantidad > prod.stock) throw malo(`Stock insuficiente: quedan ${prod.stock}`)
  const antes = prod.stock
  ajustarStock(prod, antes - cantidad)
  const m = nuevoMovimiento(prod, u, { type: 'EXIT', quantity: cantidad, antes, despues: antes - cantidad, exitReason: p.cuerpo.exitReason as 'SHRINKAGE', observation: txt(p.cuerpo.observation) || null })
  registrar(u, 'INVENTORY', 'EXIT', `Salida de ${cantidad} × ${prod.code}`, String(prod.id))
  return envolver(m, 'Salida registrada')
})
ruta('POST', '/inventory/adjustment', (p) => {
  const u = exigirPermiso(p, 'ADJUST_INVENTORY')
  const prod = unProducto(num(p.params.productId))
  const nuevo = num(p.params.newStock, -1)
  if (!Number.isInteger(nuevo) || nuevo < 0) throw malo('El stock nuevo no es válido')
  const antes = prod.stock
  ajustarStock(prod, nuevo)
  const m = nuevoMovimiento(prod, u, { type: 'ADJUSTMENT', quantity: nuevo - antes, antes, despues: nuevo, observation: txt(p.params.observation) || null })
  registrar(u, 'INVENTORY', 'ADJUSTMENT', `Ajuste de ${prod.code}: ${antes} → ${nuevo}`, String(prod.id))
  return envolver(m, 'Ajuste registrado')
})

// --- Usuarios y roles
const unUsuario = (id: number) => usuarios.find((x) => x.id === id) ?? (() => { throw noEsta('Usuario no encontrado') })()
const esCorreo = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
const estados = ['ACTIVE', 'SUSPENDED', 'INACTIVE']
ruta('GET', '/roles', (p) => (exigirAdmin(p), envolver(roles)))
ruta('GET', '/users', (p) => {
  exigirAdmin(p)
  const b = minus(txt(p.params.search))
  let l = usuarios.filter((x) => !b || minus(`${x.name} ${x.email}`).includes(b))
  if (p.params.role) l = l.filter((x) => x.role === p.params.role)
  if (p.params.status) l = l.filter((x) => x.status === p.params.status)
  return envolver(pagina(l.map(sinClave), p.params))
})
ruta('GET', '/users/:id', (p) => (exigirAdmin(p), envolver(sinClave(unUsuario(num(p.partes[0]))))))
ruta('POST', '/users', (p) => {
  const admin = exigirAdmin(p)
  const name = txt(p.cuerpo.name)
  const email = txt(p.cuerpo.email).toLowerCase()
  const clave = txt(p.cuerpo.password)
  const rol = roles.find((r) => r.id === num(p.cuerpo.roleId))
  if (!name) throw malo('El nombre es obligatorio')
  if (!esCorreo(email)) throw malo('El correo no es válido')
  if (clave.length < politicas.minPasswordLength) throw malo(`La contraseña debe tener al menos ${politicas.minPasswordLength} caracteres`)
  if (!rol) throw malo('Elige un rol')
  if (usuarios.some((x) => x.email === email)) throw malo('Ya existe un usuario con ese correo')
  const u: UsuarioDemo = { id: Math.max(0, ...usuarios.map((x) => x.id)) + 1, name, email, role: rol.name, roleId: rol.id, avatarUrl: null, status: 'ACTIVE', lastLogin: null, createdAt: iso(ahora()), updatedAt: iso(ahora()), password: clave, permisos: [] }
  usuarios.push(u)
  registrar(admin, 'USERS', 'CREATE', `Usuario ${name} creado`, String(u.id))
  return envolver(sinClave(u), 'Usuario creado')
})
ruta('PUT', '/users/:id', (p) => {
  const admin = exigirAdmin(p)
  const u = unUsuario(num(p.partes[0]))
  const email = txt(p.cuerpo.email).toLowerCase()
  const rol = roles.find((r) => r.id === num(p.cuerpo.roleId)) ?? roles.find((r) => r.id === u.roleId)!
  if (!esCorreo(email)) throw malo('El correo no es válido')
  if (usuarios.some((x) => x.id !== u.id && x.email === email)) throw malo('Ya existe un usuario con ese correo')
  if (u.id === admin.id && rol.name !== 'ADMIN') throw malo('No puedes quitarte el rol de administrador')
  Object.assign(u, { name: txt(p.cuerpo.name) || u.name, email, role: rol.name, roleId: rol.id, status: estados.includes(txt(p.cuerpo.status)) ? (p.cuerpo.status as UserStatus) : u.status, updatedAt: iso(ahora()) })
  registrar(admin, 'USERS', 'UPDATE', `Usuario ${u.name} actualizado`, String(u.id))
  return envolver(sinClave(u), 'Usuario actualizado')
})
ruta('PATCH', '/users/:id/status', (p) => {
  const admin = exigirAdmin(p)
  const u = unUsuario(num(p.partes[0]))
  if (u.id === admin.id) throw malo('No puedes cambiar el estado de tu propia cuenta')
  if (!estados.includes(txt(p.cuerpo.status))) throw malo('Estado no válido')
  u.status = p.cuerpo.status as UserStatus
  u.updatedAt = iso(ahora())
  registrar(admin, 'USERS', 'STATUS', `Usuario ${u.name}: estado ${u.status}`, String(u.id))
  return envolver(sinClave(u), 'Estado actualizado')
})
const listaPermisos = (u: UsuarioDemo) => TODOS_LOS_PERMISOS.map((x) => ({ code: x.code, label: x.label, granted: u.role === 'ADMIN' || u.permisos.includes(x.code) }))
ruta('GET', '/users/:id/permissions', (p) => (exigirAdmin(p), envolver(listaPermisos(unUsuario(num(p.partes[0]))))))
ruta('PUT', '/users/:id/permissions', (p) => {
  const admin = exigirAdmin(p)
  const u = unUsuario(num(p.partes[0]))
  if (u.role === 'ADMIN') throw malo('El administrador siempre tiene todos los permisos')
  const validos = TODOS_LOS_PERMISOS.map((x) => x.code)
  u.permisos = (Array.isArray(p.cuerpo.permissions) ? (p.cuerpo.permissions as PermissionCode[]) : []).filter((x) => validos.includes(x))
  registrar(admin, 'USERS', 'UPDATE', `Permisos de ${u.name} actualizados`, String(u.id))
  return envolver(listaPermisos(u), 'Permisos actualizados')
})

// --- Reportes
const rango = (q: Q) => ({ desde: txt(q.from) || diaDe(iso(ahora() - 29 * DIA)), hasta: txt(q.to) || hoyTexto() })
function ventasDiarias(q: Q) {
  const { desde, hasta } = rango(q)
  const rows = dias(desde, hasta).map((d) => {
    const delDia = ventasValidas().filter((v) => diaDe(v.saleDate) === d)
    const total = sumaVentas(delDia)
    return { day: d, count: delDia.length, revenue: total, netRevenue: r2(total / 1.18) }
  })
  return { from: desde, to: hasta, totalRevenue: r2(rows.reduce((s, r) => s + r.revenue, 0)), totalSales: rows.reduce((s, r) => s + r.count, 0), rows }
}
const masVendidos = (q: Q) => {
  const { desde, hasta } = rango(q)
  return topProductos(desde, hasta, num(q.limit, 10)).map((t) => ({ productId: t.productId, code: t.code, name: t.name, totalQty: t.totalQuantity, totalRevenue: t.totalRevenue }))
}
const stockBajo = () => bajos().map((x) => ({ productId: x.id, code: x.code, name: x.name, category: x.categoryName, currentStock: x.stock, minimumStock: x.minimumStock, shortage: x.minimumStock - x.stock }))
function valorizado(q: Q) {
  const { desde, hasta } = rango(q)
  const rows = productos
    .filter((x) => x.status === 'ACTIVE')
    .map((x) => {
      const suyos = movimientos.filter((m) => m.productId === x.id)
      const dentro = suyos.filter((m) => enRango(m.createdAt, desde, hasta))
      const despues = suyos.filter((m) => Date.parse(m.createdAt) > finDia(hasta))
      const sum = (t: string) => dentro.filter((m) => m.type === t).reduce((s, m) => s + m.quantity, 0)
      const neto = (l: typeof suyos) => l.reduce((s, m) => s + (m.type === 'ENTRY' || m.type === 'ADJUSTMENT' ? m.quantity : -m.quantity), 0)
      const finalStock = x.stock - neto(despues)
      return { productId: x.id, code: x.code, name: x.name, category: x.categoryName, costPrice: x.costPrice, minimumStock: x.minimumStock, initialStock: finalStock - neto(dentro), entries: sum('ENTRY'), exits: sum('EXIT'), sales: sum('SALE'), adjustments: sum('ADJUSTMENT'), finalStock, value: r2(finalStock * x.costPrice), lowStock: finalStock <= x.minimumStock }
    })
  return { from: desde, to: hasta, rows, productCount: rows.length, lowStockCount: rows.filter((r) => r.lowStock).length, totalUnits: rows.reduce((s, r) => s + r.finalStock, 0), totalValue: r2(rows.reduce((s, r) => s + r.value, 0)) }
}
ruta('GET', '/reports/sales/daily', (p) => (exigirPermiso(p, 'VIEW_REPORTS'), envolver(ventasDiarias(p.params))))
ruta('GET', '/reports/sales/top-products', (p) => (exigirPermiso(p, 'VIEW_REPORTS'), envolver(masVendidos(p.params))))
ruta('GET', '/reports/inventory/low-stock', (p) => (exigirPermiso(p, 'VIEW_REPORTS'), envolver(stockBajo())))
ruta('GET', '/reports/inventory/valued', (p) => (exigirPermiso(p, 'VIEW_REPORTS'), envolver(valorizado(p.params))))
const sinExcel = () => {
  throw malo('Las descargas en Excel no están disponibles en la demostración. Prueba con el PDF.')
}
ruta('GET', '/reports/sales/daily/excel', sinExcel)
ruta('GET', '/reports/sales/top-products/excel', sinExcel)
ruta('GET', '/reports/inventory/low-stock/excel', sinExcel)
ruta('GET', '/reports/inventory/valued/excel', sinExcel)
ruta('GET', '/reports/sales/daily/pdf', (p) => {
  const r = ventasDiarias(p.params)
  return pdfSimple('Reporte de ventas diarias', [`Del ${r.from} al ${r.to}`, `Total vendido: S/ ${r.totalRevenue.toFixed(2)} en ${r.totalSales} ventas`, '', ...r.rows.map((x) => `${x.day}   ${x.count} ventas   S/ ${x.revenue.toFixed(2)}`)])
})
ruta('GET', '/reports/sales/top-products/pdf', (p) => pdfSimple('Productos mas vendidos', masVendidos(p.params).map((x, i) => `${i + 1}. ${x.name}   ${x.totalQty} u.   S/ ${x.totalRevenue.toFixed(2)}`)))
ruta('GET', '/reports/inventory/low-stock/pdf', () => pdfSimple('Productos con stock bajo', stockBajo().map((x) => `${x.code}  ${x.name}   stock ${x.currentStock} (minimo ${x.minimumStock})`)))
ruta('GET', '/reports/inventory/valued/pdf', (p) => {
  const r = valorizado(p.params)
  return pdfSimple('Inventario valorizado', [`Del ${r.from} al ${r.to}`, `Valor total: S/ ${r.totalValue.toFixed(2)}   Unidades: ${r.totalUnits}`, '', ...r.rows.map((x) => `${x.code}  ${x.name}   ${x.finalStock} u.   S/ ${x.value.toFixed(2)}`)])
})

// --- Auditoría
ruta('GET', '/audit', (p) => {
  exigirPermiso(p, 'VIEW_AUDIT')
  const b = minus(txt(p.params.search))
  let l = auditoria
  if (p.params.module) l = l.filter((a) => a.module === p.params.module)
  if (b) l = l.filter((a) => minus(`${a.description} ${a.userEmail} ${a.action}`).includes(b))
  return envolver(pagina(l, p.params, 50))
})
ruta('GET', '/audit/user/:id', (p) => (exigirPermiso(p, 'VIEW_AUDIT'), envolver(auditoria.filter((a) => a.userId === num(p.partes[0])))))
ruta('GET', '/audit/module/:modulo', (p) => (exigirPermiso(p, 'VIEW_AUDIT'), envolver(auditoria.filter((a) => a.module === p.partes[0]))))
ruta('GET', '/audit/date-range', (p) => (exigirPermiso(p, 'VIEW_AUDIT'), envolver(auditoria.filter((a) => enRango(a.createdAt, txt(p.params.from), txt(p.params.to))))))

// --- Seguridad y respaldos (solo administración)
ruta('GET', '/security/policies', (p) => (exigirAdmin(p), envolver(politicas)))
ruta('PUT', '/security/policies', (p) => {
  const u = exigirAdmin(p)
  const reglas: [string, number, number, string][] = [
    ['minPasswordLength', 6, 64, 'La longitud mínima de la contraseña debe estar entre 6 y 64'],
    ['maxFailedAttempts', 3, 20, 'Los intentos fallidos permitidos deben estar entre 3 y 20'],
    ['lockMinutes', 1, 1440, 'El bloqueo debe durar entre 1 y 1440 minutos'],
    ['sessionHours', 1, 72, 'La sesión debe durar entre 1 y 72 horas'],
  ]
  for (const [campo, min, max, mensaje] of reglas) {
    const v = num(p.cuerpo[campo], NaN)
    if (!Number.isInteger(v) || v < min || v > max) throw malo(mensaje)
  }
  Object.assign(politicas, { minPasswordLength: num(p.cuerpo.minPasswordLength), maxFailedAttempts: num(p.cuerpo.maxFailedAttempts), lockMinutes: num(p.cuerpo.lockMinutes), sessionHours: num(p.cuerpo.sessionHours), updatedAt: iso(ahora()) })
  registrar(u, 'SECURITY', 'UPDATE', 'Políticas de seguridad actualizadas')
  return envolver(politicas, 'Políticas actualizadas')
})
ruta('GET', '/backups/settings', (p) => (exigirAdmin(p), envolver(ajustesRespaldo)))
ruta('PUT', '/backups/settings', (p) => {
  const u = exigirAdmin(p)
  const hora = txt(p.cuerpo.time)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw malo('La hora no es válida (HH:mm)')
  ajustesRespaldo.enabled = Boolean(p.cuerpo.enabled)
  ajustesRespaldo.time = hora
  registrar(u, 'BACKUPS', 'UPDATE', 'Configuración de respaldos actualizada')
  return envolver(ajustesRespaldo, 'Configuración guardada')
})
ruta('GET', '/backups', (p) => (exigirAdmin(p), envolver([...respaldos].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))))
ruta('POST', '/backups', (p) => {
  const u = exigirAdmin(p)
  const f = new Date()
  const b = { fileName: `respaldo-demo-${f.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.sql`, createdAt: iso(ahora()), sizeBytes: 4_800_000 + Math.floor(Math.random() * 90_000), createdBy: u.name, type: 'MANUAL' as const }
  respaldos.push(b)
  registrar(u, 'BACKUPS', 'CREATE', `Respaldo ${b.fileName} creado`)
  return envolver(b, 'Respaldo creado')
})
ruta('POST', '/backups/:archivo/restore', (p) => {
  const u = exigirAdmin(p)
  const nombre = decodeURIComponent(p.partes[0])
  if (!respaldos.some((b) => b.fileName === nombre)) throw noEsta('Respaldo no encontrado')
  const previo = `respaldo-demo-antes-de-restaurar-${Date.now()}.sql`
  respaldos.push({ fileName: previo, createdAt: iso(ahora()), sizeBytes: 4_810_000, createdBy: u.name, type: 'BEFORE_RESTORE' })
  registrar(u, 'BACKUPS', 'RESTORE', `Restauración desde ${nombre} (simulada: los datos de la demostración no cambian)`)
  return envolver({ restoredFrom: nombre, previousDataSavedAs: previo }, 'Restauración simulada')
})

// ---------------------------------------------------------------------------
// Adaptador de axios
const datosDe = (config: InternalAxiosRequestConfig): Q => {
  const d = config.data as unknown
  if (!d) return {}
  if (typeof d === 'string') {
    try {
      return JSON.parse(d) as Q
    } catch {
      return {}
    }
  }
  return {}
}

function responder(config: InternalAxiosRequestConfig, status: number, data: unknown, esBlob = false): AxiosResponse {
  return { data: esBlob ? data : data, status, statusText: status < 400 ? 'OK' : 'Error', headers: new AxiosHeaders(), config, request: {} }
}

export const adaptadorDemo: AxiosAdapter = async (config) => {
  await new Promise((r) => setTimeout(r, 90 + Math.random() * 160))
  const metodo = (config.method ?? 'get').toUpperCase()
  const url = (config.url ?? '').split('?')[0].replace(/^https?:\/\/[^/]+/, '').replace(/^\/api\/v1/, '')
  const cabecera = String(config.headers?.get?.('Authorization') ?? '')
  const token = cabecera.replace(/^Bearer\s+/i, '')
  const usuario = usuarios.find((x) => x.id === sesiones.get(token)) ?? null
  const esBlob = config.responseType === 'blob'
  try {
    for (const [m, patron, fn] of rutas) {
      if (m !== metodo) continue
      const coincide = patron.exec(url)
      if (!coincide) continue
      const rutaPublica = ['/auth/login', '/auth/refresh', '/auth/forgot-password', '/auth/reset-password', '/system/status'].includes(url)
      if (!usuario && !rutaPublica) throw new ErrorApi(401, 'Sesión no válida')
      if (usuario && usuario.status !== 'ACTIVE') throw new ErrorApi(403, 'Tu cuenta está suspendida. Contacta al administrador')
      const resultado = fn({ params: (config.params ?? {}) as Q, cuerpo: datosDe(config), usuario, partes: coincide.slice(1) })
      return responder(config, 200, resultado, esBlob)
    }
    throw noEsta('Recurso no encontrado')
  } catch (e) {
    const err = e instanceof ErrorApi ? e : new ErrorApi(500, 'Ocurrió un error en la demostración')
    const cuerpo = { success: false, message: err.message, data: null, errors: [err.message], timestamp: iso(ahora()) }
    const respuesta = responder(config, err.status, esBlob ? new Blob([JSON.stringify(cuerpo)], { type: 'application/json' }) : cuerpo)
    throw new AxiosError(err.message, String(err.status), config, respuesta.request, respuesta)
  }
}

void CLAVE_DEMO
void hace
void siguienteIdItem
