// Datos ficticios de la demostración: una tienda de repuestos automotrices inventada.
// Nada de aquí es de un negocio real. Las fechas se calculan respecto a hoy, para que el panel siempre se vea al día.
import type {
  AuditLog,
  Backup,
  BackupSettings,
  Category,
  Customer,
  GoodsReceipt,
  InventoryMovement,
  PermissionCode,
  Product,
  Role,
  Sale,
  SaleItem,
  SecurityPolicy,
  User,
  Vehicle,
} from '@interfaces/api.types'

export const CORREO_ADMIN = 'admin@demo.test'
export const CORREO_TRABAJADOR = 'trabajador@demo.test'
export const CLAVE_DEMO = 'demo1234'

export const TODOS_LOS_PERMISOS: { code: PermissionCode; label: string }[] = [
  { code: 'VIEW_REPORTS', label: 'Ver reportes' },
  { code: 'VIEW_AUDIT', label: 'Ver la auditoría' },
  { code: 'ADJUST_INVENTORY', label: 'Ajustar el inventario' },
  { code: 'DELETE_PRODUCTS', label: 'Eliminar productos' },
  { code: 'CANCEL_SALES', label: 'Anular ventas' },
  { code: 'EDIT_SALES', label: 'Editar ventas' },
  { code: 'MANAGE_CATEGORIES', label: 'Gestionar categorías' },
]

// Generador pseudoaleatorio con semilla: la demo se ve igual cada vez que se abre.
function semilla(n: number) {
  let a = n >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const azar = semilla(20260);
const entre = (a: number, b: number) => a + Math.floor(azar() * (b - a + 1))
const elegir = <T,>(l: T[]): T => l[Math.floor(azar() * l.length)]
const r2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100

const MIN = 60_000
const DIA = 86_400_000
const ahora = () => Date.now()
export const iso = (ms: number) => new Date(ms).toISOString()
/** Hace `d` días, a las `h` horas del día (hora local). */
export function hace(d: number, h = 10, m = 0) {
  const f = new Date(ahora() - d * DIA)
  f.setHours(h, m, 0, 0)
  return f.getTime()
}

export const roles: Role[] = [
  { id: 1, name: 'ADMIN', description: 'Administrador con acceso total al sistema' },
  { id: 2, name: 'WORKER', description: 'Trabajador de tienda y almacén' },
]

export type UsuarioDemo = User & { password: string; permisos: PermissionCode[] }
export const usuarios: UsuarioDemo[] = [
  { id: 1, name: 'Administrador Demo', email: CORREO_ADMIN, role: 'ADMIN', roleId: 1, avatarUrl: null, status: 'ACTIVE', lastLogin: iso(hace(0, 8, 5)), createdAt: iso(hace(180)), updatedAt: iso(hace(30)), password: CLAVE_DEMO, permisos: TODOS_LOS_PERMISOS.map((p) => p.code) },
  { id: 2, name: 'Carlos Mendoza', email: CORREO_TRABAJADOR, role: 'WORKER', roleId: 2, avatarUrl: null, status: 'ACTIVE', lastLogin: iso(hace(0, 8, 40)), createdAt: iso(hace(120)), updatedAt: iso(hace(20)), password: CLAVE_DEMO, permisos: ['VIEW_REPORTS', 'CANCEL_SALES'] },
  { id: 3, name: 'Rosa Quispe', email: 'rosa.quispe@demo.test', role: 'WORKER', roleId: 2, avatarUrl: null, status: 'ACTIVE', lastLogin: iso(hace(1, 9, 15)), createdAt: iso(hace(90)), updatedAt: iso(hace(15)), password: CLAVE_DEMO, permisos: ['ADJUST_INVENTORY'] },
  { id: 4, name: 'Miguel Torres', email: 'miguel.torres@demo.test', role: 'WORKER', roleId: 2, avatarUrl: null, status: 'SUSPENDED', lastLogin: iso(hace(25, 17, 30)), createdAt: iso(hace(150)), updatedAt: iso(hace(10)), password: CLAVE_DEMO, permisos: [] },
]

export const categorias: Category[] = [
  { id: 1, name: 'Frenos', description: 'Pastillas, discos y líquido de frenos', active: true, createdAt: iso(hace(170)) },
  { id: 2, name: 'Filtros', description: 'Filtros de aceite, aire, combustible y cabina', active: true, createdAt: iso(hace(170)) },
  { id: 3, name: 'Motor', description: 'Bujías, fajas, bombas y empaquetaduras', active: true, createdAt: iso(hace(170)) },
  { id: 4, name: 'Suspensión', description: 'Amortiguadores, rótulas y terminales', active: true, createdAt: iso(hace(170)) },
  { id: 5, name: 'Eléctrico', description: 'Baterías, alternadores y faros', active: true, createdAt: iso(hace(170)) },
  { id: 6, name: 'Lubricantes', description: 'Aceites de motor y de caja, refrigerantes', active: true, createdAt: iso(hace(170)) },
  { id: 7, name: 'Accesorios', description: 'Escobillas, fundas y otros', active: false, createdAt: iso(hace(160)) },
]

const veh = (id: number, brand: string, model: string, year: number, engine: string): Vehicle => ({
  id,
  brand,
  model,
  year,
  engine,
  displayName: `${brand} ${model} ${year}${engine ? ` ${engine}` : ''}`,
})
export const vehiculos: Vehicle[] = [
  veh(1, 'Toyota', 'Yaris', 2016, '1.3L'),
  veh(2, 'Toyota', 'Corolla', 2015, '1.8L'),
  veh(3, 'Hyundai', 'Accent', 2018, '1.6L'),
  veh(4, 'Hyundai', 'Elantra', 2017, '2.0L'),
  veh(5, 'Kia', 'Rio', 2019, '1.4L'),
  veh(6, 'Kia', 'Picanto', 2020, '1.2L'),
  veh(7, 'Nissan', 'Sentra', 2016, '1.8L'),
  veh(8, 'Nissan', 'Versa', 2018, '1.6L'),
  veh(9, 'Chevrolet', 'Sail', 2017, '1.5L'),
  veh(10, 'Suzuki', 'Swift', 2019, '1.2L'),
  veh(11, 'Renault', 'Logan', 2018, '1.6L'),
  veh(12, 'Peugeot', '208', 2020, '1.2L'),
  veh(13, 'Citroën', 'C3', 2019, '1.2L'),
  veh(14, 'Mazda', '3', 2016, '2.0L'),
]

// código, nombre, marca, categoría, costo, precio de venta (con IGV), stock, mínimo, vehículos compatibles
type Fila = [string, string, string, number, number, number, number, number, number[]]
const FILAS: Fila[] = [
  ['FRE-001', 'Pastillas de freno delanteras', 'Brembo', 1, 62, 115, 24, 8, [1, 2, 3, 5]],
  ['FRE-002', 'Pastillas de freno traseras', 'Brembo', 1, 48, 89, 18, 8, [1, 2, 3, 5]],
  ['FRE-003', 'Disco de freno ventilado', 'Bosch', 1, 120, 215, 9, 6, [2, 4, 7, 14]],
  ['FRE-004', 'Líquido de frenos DOT 4 500 ml', 'Castrol', 1, 14, 28, 40, 12, []],
  ['FIL-001', 'Filtro de aceite', 'Mann', 2, 9, 19, 60, 20, [1, 2, 3, 5, 6, 10]],
  ['FIL-002', 'Filtro de aire', 'Mann', 2, 15, 32, 34, 12, [1, 2, 3, 4, 5]],
  ['FIL-003', 'Filtro de combustible', 'Bosch', 2, 18, 38, 5, 10, [7, 8, 9, 11]],
  ['FIL-004', 'Filtro de cabina', 'Mahle', 2, 12, 26, 28, 10, [3, 4, 5, 12, 13]],
  ['MOT-001', 'Bujías de iridio (juego x4)', 'NGK', 3, 55, 105, 22, 8, [1, 2, 3, 4, 14]],
  ['MOT-002', 'Faja de distribución', 'Gates', 3, 70, 135, 11, 6, [7, 8, 9, 11]],
  ['MOT-003', 'Bomba de agua', 'Aisin', 3, 95, 180, 7, 5, [1, 2, 10]],
  ['MOT-004', 'Empaquetadura de culata', 'Victor Reinz', 3, 110, 205, 4, 5, [3, 4, 5]],
  ['SUS-001', 'Amortiguador delantero', 'Monroe', 4, 140, 255, 12, 6, [1, 2, 3, 7]],
  ['SUS-002', 'Amortiguador posterior', 'Monroe', 4, 110, 205, 10, 6, [1, 2, 3, 7]],
  ['SUS-003', 'Rótula de suspensión', 'TRW', 4, 38, 75, 20, 8, [3, 5, 6, 9]],
  ['SUS-004', 'Terminal de dirección', 'TRW', 4, 32, 65, 17, 8, [3, 5, 6, 9]],
  ['ELE-001', 'Batería 12V 65Ah', 'Bosch', 5, 230, 399, 8, 5, [1, 2, 3, 4, 7, 14]],
  ['ELE-002', 'Alternador reconstruido', 'Valeo', 5, 280, 480, 3, 4, [2, 7, 14]],
  ['ELE-003', 'Faro delantero derecho', 'Depo', 5, 150, 270, 6, 4, [9, 10, 11]],
  ['ELE-004', 'Foco H4 halógeno (par)', 'Philips', 5, 20, 42, 30, 10, []],
  ['LUB-001', 'Aceite 5W-30 sintético 4 L', 'Castrol', 6, 95, 165, 36, 12, []],
  ['LUB-002', 'Aceite 10W-40 semisintético 4 L', 'Mobil', 6, 70, 125, 4, 12, []],
  ['LUB-003', 'Refrigerante concentrado 1 gal', 'Prestone', 6, 28, 55, 25, 10, []],
  ['LUB-004', 'Aceite de caja ATF 1 L', 'Valvoline', 6, 26, 52, 19, 8, []],
]

const unico = (a: number[]) => [...new Set(a)]
export const productos: Product[] = FILAS.map(([code, name, brand, cat, costo, venta, stock, min, vs], i) => {
  const neto = venta / 1.18
  return {
    id: i + 1,
    code,
    name,
    description: `${name} marca ${brand}. Repuesto de reposición para uso diario.`,
    brand,
    categoryId: cat,
    categoryName: categorias.find((c) => c.id === cat)!.name,
    costPrice: costo,
    salePrice: venta,
    profitMargin: r2(((neto - costo) / neto) * 100),
    stock,
    minimumStock: min,
    lowStock: stock <= min,
    imageUrl: null,
    status: 'ACTIVE',
    vehicles: unico(vs).map((id) => vehiculos.find((v) => v.id === id)!),
    createdAt: iso(hace(150 - i)),
    updatedAt: iso(hace(5 + (i % 20))),
  }
})
productos[23].status = 'INACTIVE'

const DOC = (n: number, d: number) => String(n).padStart(d, '0')
export const clientes: Customer[] = [
  ['DNI', '45128736', 'Luis Alberto Paredes', 'luis.paredes@demo.test', '987123456', 'Av. Los Cedros 245, Surco'],
  ['DNI', '40871265', 'María Fernanda Ruiz', 'maria.ruiz@demo.test', '965432187', 'Jr. Las Begonias 132, San Isidro'],
  ['RUC', '20512345671', 'Transportes Andinos S.A.C.', 'compras@transportes-andinos.demo', '912345678', 'Av. Industrial 890, Ate'],
  ['DNI', '71234098', 'Jorge Huamán Castro', null, '954321876', null],
  ['RUC', '20601234568', 'Taller Mecánico El Pistón E.I.R.L.', 'contacto@elpiston.demo', '998877665', 'Calle Los Talleres 45, Lima'],
  ['DNI', '43219876', 'Ana Lucía Vargas', 'ana.vargas@demo.test', '976543210', 'Av. Primavera 1020, Surco'],
  ['DNI', '47651234', 'Pedro Salazar Díaz', null, '943210987', 'Jr. Cusco 310, Lima'],
  ['RUC', '10456789012', 'Ricardo Gómez Linares', 'ricardo.gomez@demo.test', '921098765', 'Av. Brasil 2300, Jesús María'],
  ['DNI', '09876543', 'Carmen Rojas Medina', 'carmen.rojas@demo.test', '934567821', 'Av. Arequipa 1540, Lince'],
  ['RUC', '20498765432', 'Flota Express del Sur S.A.', 'flota@expresssur.demo', '901234567', 'Av. Néstor Gambetta 700, Callao'],
  ['DNI', '72345166', 'Diego Castillo Flores', null, '958741236', null],
  ['DNI', '41236587', 'Sofía Herrera Paz', 'sofia.herrera@demo.test', '987456321', 'Calle Los Pinos 88, La Molina'],
].map(([documentType, documentNumber, name, email, phone, address], i) => ({
  id: i + 1,
  documentType: documentType as Customer['documentType'],
  documentNumber: documentNumber as string,
  name: name as string,
  email: email as string | null,
  phone: phone as string | null,
  address: address as string | null,
  active: true,
  createdAt: iso(hace(120 - i * 7)),
}))

export const ventas: Sale[] = []
export const movimientos: InventoryMovement[] = []
export const guias: GoodsReceipt[] = []

let idVenta = 0
let idItem = 0
let idMov = 0
export const siguienteIdVenta = () => ++idVenta
export const siguienteIdItem = () => ++idItem
export const siguienteIdMov = () => ++idMov

const IGV = 1.18
export function numeroDeVenta(id: number) {
  return `V-${DOC(id, 6)}`
}

export function armarVenta(p: {
  id: number
  clienteId: number | null
  usuario: UsuarioDemo
  metodo: Sale['paymentMethod']
  items: { producto: Product; cantidad: number; descuento: number }[]
  descuentoGlobal: number
  notas: string | null
  fecha: number
  estado?: Sale['status']
}): Sale {
  const items: SaleItem[] = p.items.map((i) => ({
    id: siguienteIdItem(),
    productId: i.producto.id,
    productCode: i.producto.code,
    productName: i.producto.name,
    quantity: i.cantidad,
    unitPrice: i.producto.salePrice,
    discount: i.descuento,
    subtotal: r2(i.producto.salePrice * i.cantidad - i.descuento),
  }))
  const suma = items.reduce((s, i) => s + i.subtotal, 0)
  const total = r2(Math.max(suma - p.descuentoGlobal, 0))
  const impuesto = r2(total - total / IGV)
  const cliente = clientes.find((c) => c.id === p.clienteId)
  return {
    id: p.id,
    saleNumber: numeroDeVenta(p.id),
    customerId: cliente?.id ?? null,
    customerName: cliente?.name ?? null,
    userId: p.usuario.id,
    userName: p.usuario.name,
    status: p.estado ?? 'COMPLETED',
    subtotal: r2(total - impuesto),
    discount: r2(items.reduce((s, i) => s + i.discount, 0) + p.descuentoGlobal),
    tax: impuesto,
    total,
    paymentMethod: p.metodo,
    notes: p.notas,
    items,
    saleDate: iso(p.fecha),
    createdAt: iso(p.fecha),
  }
}

const activos = productos.filter((p) => p.status === 'ACTIVE')
const vendedores = usuarios.filter((u) => u.status === 'ACTIVE')
const metodos: Sale['paymentMethod'][] = ['CASH', 'CASH', 'CARD', 'TRANSFER', 'CARD', 'CREDIT']

// Ventas de los últimos 30 días (más movimiento los días hábiles y algunas al día de hoy).
const fechas: number[] = []
for (let d = 29; d >= 0; d--) {
  const cuantas = d === 0 ? 5 : entre(1, 3) + (d % 7 === 0 ? 0 : 1)
  for (let k = 0; k < cuantas; k++) fechas.push(hace(d, entre(9, 18), entre(0, 59)))
}
fechas.sort((a, b) => a - b)
const ahoraMs = ahora()
for (const f of fechas) {
  if (f > ahoraMs) continue
  const n = entre(1, 3)
  const items: { producto: Product; cantidad: number; descuento: number }[] = []
  for (let k = 0; k < n; k++) {
    const producto = elegir(activos)
    if (items.some((i) => i.producto.id === producto.id)) continue
    items.push({ producto, cantidad: entre(1, 3), descuento: azar() < 0.1 ? 5 : 0 })
  }
  ventas.push(
    armarVenta({
      id: siguienteIdVenta(),
      clienteId: azar() < 0.65 ? elegir(clientes).id : null,
      usuario: elegir(vendedores),
      metodo: elegir(metodos),
      items,
      descuentoGlobal: 0,
      notas: null,
      fecha: f,
      estado: azar() < 0.06 ? 'CANCELLED' : 'COMPLETED',
    }),
  )
}

// Movimientos de inventario: una salida por venta, guías de entrada y algunos ajustes o salidas manuales.
function mov(p: Partial<InventoryMovement> & Pick<InventoryMovement, 'productId' | 'type' | 'quantity' | 'createdAt'>): InventoryMovement {
  const prod = productos.find((x) => x.id === p.productId)!
  const user = p.userId ? usuarios.find((u) => u.id === p.userId)! : usuarios[0]
  return {
    id: siguienteIdMov(),
    productCode: prod.code,
    productName: prod.name,
    userId: user.id,
    userName: user.name,
    saleId: null,
    receiptNumber: null,
    supplier: null,
    stockBefore: 0,
    stockAfter: 0,
    unitCost: null,
    exitReason: null,
    observation: null,
    ...p,
  }
}
for (const v of ventas) {
  if (v.status !== 'COMPLETED') continue
  for (const it of v.items) {
    movimientos.push(mov({ productId: it.productId, type: 'SALE', quantity: it.quantity, saleId: v.id, userId: v.userId, createdAt: v.createdAt, observation: `Venta ${v.saleNumber}` }))
  }
}
const proveedores = ['Distribuidora Automotriz Lima S.A.C.', 'Importaciones Andes E.I.R.L.', 'Repuestos del Pacífico S.A.']
for (let g = 0; g < 5; g++) {
  const dias = 28 - g * 6
  const proveedor = proveedores[g % proveedores.length]
  const numero = `GE-${DOC(g + 1, 6)}`
  const lineas: InventoryMovement[] = []
  for (let k = 0; k < 3; k++) {
    const producto = activos[(g * 5 + k * 3) % activos.length]
    lineas.push(
      mov({
        productId: producto.id,
        type: 'ENTRY',
        quantity: entre(10, 30),
        userId: g % 2 ? 3 : 1,
        createdAt: iso(hace(dias, 11 + k)),
        receiptNumber: numero,
        supplier: proveedor,
        unitCost: producto.costPrice,
      }),
    )
  }
  movimientos.push(...lineas)
  guias.push({ id: g + 1, receiptNumber: numero, supplier: proveedor, invoiceNumber: `F001-${DOC(2400 + g * 13, 6)}`, observation: null, userName: lineas[0].userName, createdAt: lineas[0].createdAt, items: lineas })
}
movimientos.push(
  mov({ productId: 12, type: 'EXIT', quantity: 2, userId: 3, createdAt: iso(hace(9, 15)), exitReason: 'SHRINKAGE', observation: 'Empaques dañados en el almacén' }),
  mov({ productId: 7, type: 'ADJUSTMENT', quantity: 3, userId: 1, createdAt: iso(hace(14, 12)), observation: 'Conteo físico de inventario' }),
)

// Deja el stock actual tal cual y reconstruye hacia atrás el stock antes y después de cada movimiento.
const delta = (m: InventoryMovement) => (m.type === 'ENTRY' ? m.quantity : m.type === 'ADJUSTMENT' ? m.quantity : -m.quantity)
for (const p of productos) {
  const suyos = movimientos.filter((m) => m.productId === p.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const neto = suyos.reduce((s, m) => s + delta(m), 0)
  if (p.stock - neto < 0) p.stock += neto - p.stock + entre(8, 20)
  let corriente = p.stock
  for (const m of suyos) {
    m.stockAfter = corriente
    m.stockBefore = corriente - delta(m)
    corriente = m.stockBefore
  }
  p.lowStock = p.stock <= p.minimumStock
}
movimientos.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
movimientos.forEach((m, i) => (m.id = movimientos.length - i))

// Bitácora de auditoría.
export const auditoria: AuditLog[] = []
let idAuditoria = 0
export function registrar(usuario: { id: number; email: string }, module: string, action: string, description: string, entityId: string | null = null, cuando = ahora()) {
  auditoria.unshift({ id: ++idAuditoria, userId: usuario.id, userEmail: usuario.email, module, action, entityId, description, metadata: null, ipAddress: '192.168.1.20', createdAt: iso(cuando) })
}
for (const v of [...ventas].slice(-24)) {
  const u = usuarios.find((x) => x.id === v.userId)!
  registrar(u, 'SALES', v.status === 'CANCELLED' ? 'CANCEL' : 'CREATE', v.status === 'CANCELLED' ? `Venta ${v.saleNumber} anulada` : `Venta ${v.saleNumber} registrada por S/ ${v.total.toFixed(2)}`, String(v.id), Date.parse(v.createdAt))
}
for (let d = 12; d >= 0; d -= 2) registrar(usuarios[d % 3], 'AUTH', 'LOGIN', 'Inicio de sesión', null, hace(d, 8, 30))
registrar(usuarios[0], 'PRODUCTS', 'UPDATE', 'Producto FIL-003 actualizado: nuevo precio', '7', hace(6, 10))
registrar(usuarios[0], 'USERS', 'UPDATE', 'Permisos de Carlos Mendoza actualizados', '2', hace(8, 16))
registrar(usuarios[0], 'USERS', 'STATUS', 'Usuario Miguel Torres suspendido', '4', hace(10, 9))
registrar(usuarios[2], 'INVENTORY', 'EXIT', 'Salida manual de FIL: empaques dañados', '12', hace(9, 15))
registrar(usuarios[0], 'CATEGORIES', 'UPDATE', 'Categoría Accesorios desactivada', '7', hace(20, 14))
auditoria.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
auditoria.forEach((a, i) => (a.id = auditoria.length - i))

export const respaldos: Backup[] = [
  { fileName: 'respaldo-demo-hoy-0200.sql', createdAt: iso(hace(0, 2, 0)), sizeBytes: 4_812_300, createdBy: 'Sistema', type: 'AUTOMATIC' },
  { fileName: 'respaldo-demo-ayer-0200.sql', createdAt: iso(hace(1, 2, 0)), sizeBytes: 4_790_114, createdBy: 'Sistema', type: 'AUTOMATIC' },
  { fileName: 'respaldo-demo-manual.sql', createdAt: iso(hace(4, 17, 45)), sizeBytes: 4_655_902, createdBy: 'Administrador Demo', type: 'MANUAL' },
  { fileName: 'respaldo-demo-antes-de-restaurar.sql', createdAt: iso(hace(12, 11, 20)), sizeBytes: 4_401_377, createdBy: 'Administrador Demo', type: 'BEFORE_RESTORE' },
]
export const ajustesRespaldo: BackupSettings = { enabled: true, time: '02:00', lastRunDate: iso(hace(0, 2, 0)).slice(0, 10), lastError: null, lastErrorAt: null }
export const politicas: SecurityPolicy = { minPasswordLength: 8, maxFailedAttempts: 5, lockMinutes: 15, sessionHours: 8, updatedAt: iso(hace(30)) }

export const hoyMs = ahora
export { MIN, DIA }
