// Fuente única de los proyectos: la usan la lista, las páginas de detalle y la versión clásica.
// Para agregar un proyecto, se agrega una entrada aquí y su captura en public/proyectos/.

export type Proyecto = {
  /** Va en la dirección: /proyectos/<slug> */
  slug: string;
  titulo: string;
  /** Una línea que dice qué es. */
  tipo: string;
  /** Resumen corto, para las tarjetas. */
  descripcion: string;
  /** Párrafo de presentación de la página de detalle. */
  introduccion: string;
  /** Lo que tiene el proyecto, verificado en su código. */
  incluye: string[];
  tecnologias: string[];
  repo: string;
  demo?: string;
  /** Qué debe saber quien prueba la demo en el visor (por ejemplo, que los datos se guardan de verdad). */
  avisoDemo?: string;
  imagen: { src: string; alt: string };
};

export const proyectos: Proyecto[] = [
  {
    slug: "cinerama",
    titulo: "Sistema de Cinerama",
    tipo: "Cartelera y venta de entradas de cine",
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
    demo: "https://cinerama-pacifico.vercel.app",
    avisoDemo:
      "Estás viendo el sistema real, conectado a su base de datos. Si creas una cuenta o compras entradas, esos datos se guardan de verdad: usa datos de prueba.",
    imagen: {
      src: "/proyectos/cinerama.png",
      alt: "Captura de pantalla de la página de inicio de Cinerama, con la cartelera en un carrusel de estrenos",
    },
  },
  {
    slug: "seblaza",
    titulo: "Tienda en línea Seblaza",
    tipo: "Tienda en línea",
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
    demo: "https://seblaza.vercel.app",
    avisoDemo:
      "Estás viendo el sistema real, conectado a su base de datos. Si creas una cuenta o haces un pedido, esos datos se guardan de verdad: usa datos de prueba.",
    imagen: {
      src: "/proyectos/seblaza.png",
      alt: "Captura de pantalla de la página de inicio de la tienda Seblaza, con el catálogo de productos",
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
