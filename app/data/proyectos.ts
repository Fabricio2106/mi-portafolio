// Fuente única de los proyectos: la usan la lista, las páginas de detalle y la versión clásica.
// Para agregar un proyecto, se agrega una entrada aquí y su captura en public/proyectos/.

/** Cuenta de prueba: el visor ofrece un botón «Entrar como…» que inicia sesión sin escribir datos. */
export type CuentaDemo = {
  rol: string;
  correo: string;
  /** Dónde queda la persona tras entrar, relativo a la demo (vacío = inicio). */
  ruta: string;
};

export type Proyecto = {
  /** Va en la dirección: /proyectos/<slug> */
  slug: string;
  titulo: string;
  /** Nombre del negocio al que pertenece, debajo del título (el título dice qué es el sistema). */
  tipo: string;
  /** Resumen corto, para las tarjetas. */
  descripcion: string;
  /** Párrafo de presentación de la página de detalle. */
  introduccion: string;
  /** Lo que tiene el proyecto, verificado en su código. */
  incluye: string[];
  tecnologias: string[];
  repo: string;
  /** Ruta de la demo, dentro de este mismo sitio: public/demo-apps/<slug>/. Usa datos ficticios. */
  demo?: string;
  /** Cuentas de prueba de la demo, con las que el visor ofrece entrar con un clic. */
  cuentasDemo?: CuentaDemo[];
  /** Rol de la cuenta de prueba con la que se toma la captura (entra y se fotografía su pantalla). Sin esto, se captura el inicio de la demo. */
  capturaComo?: string;
  imagen: { src: string; alt: string };
};

export const proyectos: Proyecto[] = [
  {
    slug: "cinerama",
    titulo: "Venta de entradas de cine",
    tipo: "Cinerama Pacífico",
    descripcion:
      "Sitio web de cartelera y venta de entradas de cine. Cada compra se registra con sus asientos y el precio lo calcula el servidor. La autenticación, la base de datos Postgres y las reglas de seguridad corren en Supabase.",
    introduccion:
      "Un sitio de cartelera y venta de entradas de cine. El público elige película, fecha, hora y butacas, y cada compra se registra con sus asientos. El precio lo calcula el servidor, no el navegador. La autenticación, la base de datos Postgres y las reglas de seguridad corren en Supabase.",
    incluye: [
      "Cartelera con carrusel de estrenos y una ficha de cada película, con su tráiler.",
      "Elección de la fecha y la hora de la función, y selección de butacas en la sala.",
      "Resumen de la compra y ticket con código QR, listo para imprimir.",
      "Cuentas de usuario con inicio de sesión, perfil y recuperación de contraseña.",
      "Cartelera que se actualiza sola cuando cambian películas, funciones o salas, con las butacas ocupadas avisadas en tiempo real.",
      "Panel de administración: resumen, películas, funciones, salas, ventas y validación de entradas, que detecta las ya usadas.",
      "Libro de reclamaciones virtual, cuyos reclamos se guardan de forma segura en la base de datos.",
      "Páginas de cómo llegar, normas y avisos legales.",
    ],
    tecnologias: ["React", "Vite", "Tailwind CSS", "Supabase", "PostgreSQL"],
    repo: "https://github.com/Fabricio2106/sistema-cines",
    demo: "/demo-apps/cinerama/",
    cuentasDemo: [
      { rol: "Cliente", correo: "cliente@demo.test", ruta: "" },
      { rol: "Administración", correo: "admin@demo.test", ruta: "admin" },
      { rol: "Boletería", correo: "boleteria@demo.test", ruta: "admin" },
    ],
    imagen: {
      src: "/proyectos/cinerama.png",
      alt: "Captura de pantalla de la página de inicio de Cinerama, con la cartelera en un carrusel de estrenos",
    },
  },
  {
    slug: "seblaza",
    titulo: "Tienda de aire acondicionado",
    tipo: "Seblaza",
    descripcion:
      "Tienda en línea con catálogo de productos, carrito de compras, pago y seguimiento de pedidos. Incluye registro e inicio de sesión de clientes, reseñas y un panel de administración.",
    introduccion:
      "Una tienda en línea con catálogo de productos, carrito de compras, pago y seguimiento de pedidos. Los clientes tienen su cuenta, pueden dejar reseñas, y el negocio administra productos, pedidos y clientes desde un panel.",
    incluye: [
      "Catálogo de productos con filtros por categoría, y una página de detalle con control de stock.",
      "Carrito de compras, y la opción de comprar un producto directamente.",
      "Compra con datos de entrega y una pantalla de pago con varios métodos: tarjeta, PayPal y Yape o Plin.",
      "Cuentas de clientes con registro, inicio de sesión y perfil.",
      "Sección de pedidos, con el estado de cada uno.",
      "Reseñas de productos, con calificación.",
      "Formulario de contacto que envía los mensajes por correo con EmailJS.",
      "Panel de administración: resumen general, pedidos, inventario de productos y clientes.",
    ],
    tecnologias: ["React", "Vite", "Supabase", "Bootstrap", "EmailJS"],
    repo: "https://github.com/Fabricio2106/Seblaza",
    demo: "/demo-apps/seblaza/",
    cuentasDemo: [
      { rol: "Cliente", correo: "cliente@demo.test", ruta: "" },
      { rol: "Administración", correo: "admin@demo.test", ruta: "admin" },
    ],
    imagen: {
      src: "/proyectos/seblaza.png",
      alt: "Captura de pantalla de la página de inicio de la tienda Seblaza, con el catálogo de productos",
    },
  },
  {
    slug: "blu",
    titulo: "Pedidos para heladería",
    tipo: "BLU · il gelato del barrio",
    descripcion:
      "Sitio de una heladería artesanal donde el cliente arma su pedido eligiendo sede, potes y sabores, y lo recoge pagando en tienda. Incluye cuentas con confirmación de correo, perfil y el historial de pedidos.",
    introduccion:
      "El sitio de una heladería artesanal con cuatro sedes. El cliente crea su cuenta, confirma su correo con un código, arma su pedido paso a paso y recibe un código con QR para recogerlo y pagar en la sede. El precio lo calcula el servidor.",
    incluye: [
      "Pedido en cuatro pasos: sede, potes y cantidad, sabores, y datos de recojo con forma de pago.",
      "Sabores por sede: cada sede ofrece su propia vitrina, y el servidor lo valida.",
      "Cuentas de clientes con registro, inicio de sesión y recuperación de contraseña con código por correo.",
      "Confirmación del correo con un código de 6 dígitos antes de poder pedir.",
      "Pedido confirmado con código y QR para recoger y pagar en la sede.",
      "Perfil del cliente con sus datos, cambio de contraseña y el historial de sus pedidos.",
      "Precios calculados en el servidor, nunca con lo que envía el navegador.",
    ],
    tecnologias: ["React", "Vite", "TypeScript", "Material UI", "NestJS", "PostgreSQL"],
    repo: "https://github.com/Fabricio2106/blu-gelateria",
    demo: "/demo-apps/blu/",
    cuentasDemo: [{ rol: "Cliente", correo: "cliente@demo.test", ruta: "" }],
    imagen: {
      src: "/proyectos/blu.png",
      alt: "Captura de pantalla de la página de inicio del sitio de la heladería BLU",
    },
  },
  {
    slug: "cumpleanos",
    titulo: "Registro de invitados",
    tipo: "Invitaciones de cumpleaños",
    descripcion:
      "Sistema para registrar a los invitados de una fiesta: el anfitrión crea el evento y comparte un enlace con QR, y cada invitado se registra desde su celular. El panel lista a los asistentes y los exporta.",
    introduccion:
      "Un sistema para llevar la lista de invitados de una fiesta de cumpleaños. El anfitrión crea el evento, comparte un enlace con su código QR y cada invitado se registra desde su celular. Desde un panel ve a los asistentes y puede exportarlos.",
    incluye: [
      "Inicio de sesión del anfitrión, restringido a los correos autorizados.",
      "Creación y edición de eventos, con la opción de abrir o cerrar el registro.",
      "Enlace de registro por evento y código QR descargable para compartir.",
      "Registro de invitados desde el celular, con nombre, edad y celular opcional.",
      "Aviso cuando el invitado ya estaba registrado, sin duplicados.",
      "Lista de invitados con búsqueda por nombre o celular, y eliminación.",
      "Exportación de la lista a CSV y a PDF.",
    ],
    tecnologias: ["React", "Vite", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL"],
    repo: "https://github.com/Fabricio2106/Cumplea-os",
    demo: "/demo-apps/cumpleanos/",
    cuentasDemo: [{ rol: "Administración", correo: "admin@demo.test", ruta: "admin" }],
    capturaComo: "Administración",
    imagen: {
      src: "/proyectos/cumpleanos.png",
      alt: "Captura de pantalla del panel de administración del registro de invitados",
    },
  },
  {
    slug: "losreyes",
    titulo: "Sistema de inventario y ventas",
    tipo: "De los Reyes Auto Parts",
    descripcion:
      "Sistema de gestión para una tienda de repuestos automotrices: punto de venta con boleta, inventario con guías de entrada, clientes, reportes, auditoría y respaldos. Los trabajadores y el administrador tienen permisos distintos.",
    introduccion:
      "Un ERP para una tienda de repuestos automotrices. Cubre la venta en mostrador con boleta, el control del almacén y los clientes, y le da al dueño reportes, auditoría y respaldos. Cada persona entra con su rol y solo ve lo que le corresponde.",
    incluye: [
      "Punto de venta con búsqueda de productos, cliente por DNI o RUC, métodos de pago, descuentos, IGV incluido y boleta en PDF.",
      "Productos con código, categoría, precios, margen y los vehículos compatibles; catálogo de vehículos por marca y modelo.",
      "Inventario con guías de entrada de mercadería, salidas manuales con motivo y ajustes de stock, y el historial de cada movimiento.",
      "Alertas de stock bajo y un panel de almacén con el valor del inventario.",
      "Panel de ventas con ingresos de la semana, productos más vendidos y la actividad de cada trabajador.",
      "Reportes de ventas diarias, más vendidos, stock bajo e inventario valorizado, con descarga en PDF y Excel.",
      "Usuarios con rol de administrador o trabajador, y permisos que el administrador asigna uno a uno.",
      "Auditoría de las acciones, políticas de seguridad de las contraseñas y la sesión, y respaldos de la base de datos.",
    ],
    tecnologias: ["React", "Vite", "TypeScript", "Tailwind CSS", "Spring Boot", "PostgreSQL"],
    repo: "https://github.com/alexis20010211/Frontend-DelosReyes",
    demo: "/demo-apps/losreyes/",
    cuentasDemo: [
      { rol: "Administración", correo: "admin@demo.test", ruta: "dashboard" },
      { rol: "Trabajador", correo: "trabajador@demo.test", ruta: "dashboard" },
    ],
    capturaComo: "Administración",
    imagen: {
      src: "/proyectos/losreyes.png",
      alt: "Captura de pantalla del panel principal del sistema de De los Reyes, con los ingresos de la semana y los productos más vendidos",
    },
  },
];

export function obtenerProyecto(slug: string): Proyecto | undefined {
  return proyectos.find((p) => p.slug === slug);
}

/** El proyecto que sigue al indicado; después del último vuelve al primero. */
export function proyectoSiguiente(slug: string): Proyecto {
  const i = proyectos.findIndex((p) => p.slug === slug);
  return proyectos[(i + 1) % proyectos.length];
}

/** El proyecto anterior al indicado; antes del primero vuelve al último. */
export function proyectoAnterior(slug: string): Proyecto {
  const i = proyectos.findIndex((p) => p.slug === slug);
  return proyectos[(i - 1 + proyectos.length) % proyectos.length];
}
