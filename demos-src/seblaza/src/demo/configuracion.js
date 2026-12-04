// Seblaza (demo): tablas y datos de partida. Todo es ficticio (productos, marcas, clientes y pedidos).
import { foto } from "../../../compartido/imagenes.js";

export const CUENTAS_DEMO = {
  cliente: { email: "cliente@demo.test", password: "demo1234" },
  admin: { email: "admin@demo.test", password: "demo1234" },
};

const ID = (n) => `${n.toString(16).padStart(8, "0")}-0000-4000-8000-000000000000`;
const DIAS = 86400000;
const hace = (dias, horas = 0) => new Date(Date.now() - dias * DIAS - horas * 3600000).toISOString();

// [nombre, categoría, marca, modelo, precio, stock, estado, precio anterior, tipo de dibujo, matiz]
const PRODUCTOS = [
  ["Extractor de baño silencioso", "extractor", "Brisa", "EB-100", 89.9, 25, "disponible", null, "extractor", 200],
  ["Extractor de cocina 6 pulgadas", "extractor", "Aerolux", "EC-150", 129.0, 18, "oferta", 159.0, "extractor", 30],
  ["Extractor industrial de pared", "extractor", "Nórdika", "EI-300", 289.0, 8, "disponible", null, "extractor", 160],
  ["Extractor en línea para ducto", "extractor", "Brisa", "EL-200", 179.5, 12, "disponible", null, "extractor", 120],
  ["Extractor de ventana", "extractor", "Aerolux", "EV-120", 99.0, 20, "oferta", 119.0, "extractor", 260],
  ["Aire acondicionado split 9000 BTU", "aire acondicionado", "Nórdika", "AS-9", 1290.0, 6, "disponible", null, "aire", 205],
  ["Aire acondicionado split 12000 BTU", "aire acondicionado", "Nórdika", "AS-12", 1590.0, 5, "oferta", 1790.0, "aire", 190],
  ["Aire acondicionado inverter 18000 BTU", "aire acondicionado", "Aerolux", "AI-18", 2290.0, 3, "disponible", null, "aire", 215],
  ["Aire acondicionado portátil", "aire acondicionado", "Brisa", "AP-12", 1190.0, 7, "disponible", null, "aire", 175],
  ["Aire acondicionado de ventana 12000 BTU", "aire acondicionado", "Aerolux", "AV-12", 990.0, 9, "oferta", 1150.0, "aire", 240],
];

const DESCRIPCIONES = {
  extractor: "Renueva el aire del ambiente y elimina humedad y olores. Instalación sencilla y funcionamiento silencioso. Producto de ejemplo para la demostración.",
  "aire acondicionado": "Enfría rápido y de forma uniforme con bajo consumo de energía. Incluye control remoto y modo de ahorro. Producto de ejemplo para la demostración.",
};

const CLIENTES = [
  { id: ID(1), email: CUENTAS_DEMO.cliente.email, nombre: "Camila", apellidos: "Rojas", dni: "70000001", telefono: "900000001", nacimiento: "1998-05-14" },
  { id: ID(3), email: "valeria.soto@demo.test", nombre: "Valeria", apellidos: "Soto", dni: "70000003", telefono: "900000003", nacimiento: "1995-02-03" },
  { id: ID(4), email: "diego.campos@demo.test", nombre: "Diego", apellidos: "Campos", dni: "70000004", telefono: "900000004", nacimiento: "1992-11-21" },
  { id: ID(5), email: "lucia.fernandez@demo.test", nombre: "Lucía", apellidos: "Fernández", dni: "70000005", telefono: "900000005", nacimiento: "2000-07-09" },
];

const direccion = (calle, distrito) => JSON.stringify({ calle, numero: "123", distrito, ciudad: "Lima", departamento: "Lima", codigoPostal: "15000", referencia: "" });

// [cliente, estado, días atrás, método de pago, [[producto (posición), cantidad], ...], dirección]
const PEDIDOS = [
  [0, "entregado", 12, 1, [[0, 1]], direccion("Av. Ejemplo", "San Isidro")],
  [0, "entregado", 7, 4, [[3, 1], [4, 2]], direccion("Jr. Muestra", "Miraflores")],
  [0, "enviado", 2, 2, [[5, 1]], direccion("Av. Ejemplo", "San Isidro")],
  [1, "en proceso", 1, 3, [[1, 2]], direccion("Calle Demo", "Surco")],
  [2, "entregado", 5, 1, [[7, 1]], direccion("Av. Prueba", "La Molina")],
  [3, "cancelado", 4, 4, [[8, 1]], direccion("Jr. Ficticio", "Barranco")],
  [2, "en proceso", 0, 2, [[2, 1], [9, 1]], direccion("Av. Prueba", "La Molina")],
];

function semilla() {
  const productos = PRODUCTOS.map(([nombre, categoria, marca, modelo, precio, stock, estado, anterior, tipo, matiz], i) => ({
    id: i + 1,
    nombre,
    descripcion: DESCRIPCIONES[categoria],
    categoria,
    modelo,
    marca,
    precio,
    stock,
    estado,
    precio_anterior: anterior,
    img_url: foto(nombre, tipo, matiz),
  }));

  const perfiles = [
    ...CLIENTES.map((c) => ({ id: c.id, nombres: c.nombre, apellidos: c.apellidos, dni: c.dni, telefono: c.telefono, fecha_nacimiento: c.nacimiento, direccion: "Av. Ejemplo 123, Lima", rol: "cliente" })),
    { id: ID(2), nombres: "Admin", apellidos: "Demo", dni: null, telefono: null, fecha_nacimiento: null, direccion: null, rol: "administrador" },
  ];

  const pedidos = [];
  const detalles = [];
  const pagos = [];
  PEDIDOS.forEach(([cliente, estado, dias, metodo, items, dir], i) => {
    const id = i + 1;
    const fecha = hace(dias, 3);
    const total = items.reduce((s, [p, q]) => s + productos[p].precio * q, 0);
    pedidos.push({ id, id_usuario: CLIENTES[cliente].id, fecha_pedido: fecha, estado_pedido: estado, total, direccion_envio: dir });
    items.forEach(([p, q], k) => detalles.push({ id: detalles.length + 1, id_pedido: id, id_producto: productos[p].id, cantidad: q, precio_unitario: productos[p].precio, _k: k }));
    pagos.push({ id, id_pedido: id, id_metodo_pago: metodo, monto: total, estado_pago: estado === "cancelado" ? "cancelado" : "completado", fecha_pago: fecha, referencia_transaccion: `TXN-DEMO-${1000 + id}` });
  });
  detalles.forEach((d) => delete d._k);

  return {
    tablas: {
      productos,
      perfiles,
      metodos_pago: [
        { id: 1, nombre: "Tarjeta de crédito" },
        { id: 2, nombre: "Tarjeta de débito" },
        { id: 3, nombre: "PayPal" },
        { id: 4, nombre: "Yape/Plin" },
      ],
      pedidos,
      detalles_pedido: detalles,
      pagos,
    },
    usuarios: [
      ...CLIENTES.map((c) => ({ id: c.id, email: c.email, password: "demo1234", user_metadata: { nombre: c.nombre }, created_at: "2026-01-01T00:00:00.000Z" })),
      { id: ID(2), email: CUENTAS_DEMO.admin.email, password: CUENTAS_DEMO.admin.password, user_metadata: { nombre: "Admin", rol: "administrador" }, created_at: "2026-01-01T00:00:00.000Z" },
    ],
  };
}

export const configuracion = {
  nombre: "seblaza",
  version: 1,
  semilla,
  autoincremento: { productos: "id", pedidos: "id", detalles_pedido: "id", pagos: "id" },
  relaciones: {
    pedidos: {
      detalles_pedido: { tabla: "detalles_pedido", local: "id", remota: "id_pedido", muchos: true },
      pagos: { tabla: "pagos", local: "id", remota: "id_pedido", muchos: true },
      perfiles: { tabla: "perfiles", local: "id_usuario", remota: "id", muchos: false },
    },
    detalles_pedido: { productos: { tabla: "productos", local: "id_producto", remota: "id", muchos: false } },
  },
  // Igual que el disparador del esquema real: cada cuenta nueva recibe su perfil.
  alRegistrarUsuario: (usuario, ctx) => {
    ctx.tabla("perfiles").push({ id: usuario.id, nombres: usuario.user_metadata?.nombre ?? null, apellidos: null, dni: null, telefono: null, fecha_nacimiento: null, direccion: null, rol: "cliente" });
  },
  // Reglas que en el sistema real aplica la base (RLS): cada cliente solo ve lo suyo; el administrador, todo.
  lectura: {
    pedidos: (fila, ctx) => esAdmin(ctx) || fila.id_usuario === ctx.uid(),
    perfiles: (fila, ctx) => esAdmin(ctx) || fila.id === ctx.uid(),
  },
};

function esAdmin(ctx) {
  const uid = ctx.uid();
  return ctx.tabla("perfiles").some((p) => p.id === uid && p.rol === "administrador");
}
