// Datos de partida de la demo de Cinerama. Todo es ficticio: películas, cuentas, compras y clientes.
import { banner, cartel } from "../../../compartido/imagenes.js";
import { fechaLima, sumarDias } from "./fechas.js";

export const CUENTAS_DEMO = {
  cliente: { email: "cliente@demo.test", password: "demo1234" },
  admin: { email: "admin@demo.test", password: "demo1234" },
  boleteria: { email: "boleteria@demo.test", password: "demo1234" },
};

const ID = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

// Generador pseudoaleatorio con semilla fija: la demo arranca siempre con los mismos datos.
const crearAzar = (inicio) => {
  let s = inicio;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

const SALAS = [
  { id: 1, nombre: "Sala 1", filas: ["A", "B", "C", "D", "E"], asientos_por_fila: 12 },
  { id: 2, nombre: "Sala 2", filas: ["A", "B", "C", "D"], asientos_por_fila: 10 },
  { id: 3, nombre: "Sala 3 · Premium", filas: ["A", "B", "C"], asientos_por_fila: 8 },
];

// [id, título, género, clasificación, descripción, matiz, ¿lleva banner?, días desde el estreno]
const PELICULAS = [
  ["marea-roja", "Marea Roja", "Thriller", "+14", "Un pescador descubre que la marea trae algo más que peces. Esa noche, el pueblo entero decide callar.", 355, true, 2],
  ["el-faro-dormido", "El Faro Dormido", "Terror", "+14 c/DNI", "Nadie sube al faro desde hace cuarenta años. Esta noche, la luz volvió a encenderse sola.", 215, true, null],
  ["cartas-a-medianoche", "Cartas a Medianoche", "Drama", "APT", "Dos desconocidos se escriben cada noche sin saber que viven en el mismo edificio.", 320, true, 5],
  ["ruta-9", "Ruta 9", "Acción", "+14", "Doce horas, un camión sin frenos y una carretera que no perdona. Nadie baja hasta llegar.", 28, true, null],
  ["la-ultima-funcion", "La Última Función", "Comedia", "APT", "El dueño de un cine de barrio tiene una semana para salvarlo, y a su equipo, del desastre.", 45, false, null],
  ["oceano-naranja", "Océano Naranja", "Animación", "APT", "Una pequeña medusa viaja al fondo del mar para devolverle el color al atardecer.", 190, true, 9],
  ["codice-tres", "Códice Tres", "Ciencia ficción", "+14", "Una archivista encuentra un manuscrito que describe, con exactitud, el día de mañana.", 265, false, null],
  ["pasos-en-la-niebla", "Pasos en la Niebla", "Misterio", "+14 c/DNI", "Un detective retirado vuelve a un caso que cerró hace veinte años. Alguien lo estaba esperando.", 155, false, null],
  ["familia-en-obras", "Familia en Obras", "Comedia", "APT", "Tres generaciones bajo un mismo techo en plena remodelación. Cada pared esconde un secreto.", 85, false, null],
  ["horizonte-cero", "Horizonte Cero", "Aventura", "APT", "Cuatro amigos cruzan el desierto en busca de un faro del que todos hablan y nadie ha visto.", 15, true, 1],
];

// [película, id, hora, sala, precio]
const FUNCIONES = [
  ["marea-roja", "f1", "18:30", 1, 18], ["marea-roja", "f2", "21:00", 1, 18],
  ["el-faro-dormido", "f1", "19:15", 2, 18], ["el-faro-dormido", "f2", "21:45", 2, 18],
  ["cartas-a-medianoche", "f1", "17:00", 3, 22], ["cartas-a-medianoche", "f2", "20:00", 3, 22],
  ["ruta-9", "f1", "16:30", 1, 18], ["ruta-9", "f2", "19:00", 1, 18],
  ["la-ultima-funcion", "f1", "15:30", 2, 15], ["la-ultima-funcion", "f2", "17:45", 2, 15],
  ["oceano-naranja", "f1", "14:00", 1, 15], ["oceano-naranja", "f2", "16:15", 2, 15],
  ["codice-tres", "f1", "20:30", 3, 22],
  ["pasos-en-la-niebla", "f1", "21:15", 2, 18], ["pasos-en-la-niebla", "f2", "22:00", 1, 18],
  ["familia-en-obras", "f1", "14:30", 2, 15], ["familia-en-obras", "f2", "17:00", 1, 15],
  ["horizonte-cero", "f1", "16:00", 1, 15], ["horizonte-cero", "f2", "18:15", 2, 15],
];

const CLIENTES = [
  { id: ID(1), email: CUENTAS_DEMO.cliente.email, password: CUENTAS_DEMO.cliente.password, user_metadata: { nombre: "Camila", apellidos: "Rojas", dni: "70000001", celular: "900000001", fecha_nacimiento: "1998-05-14", genero: "femenino", acepta_promociones: true } },
  { id: ID(4), email: "valeria.soto@demo.test", password: "demo1234", user_metadata: { nombre: "Valeria", apellidos: "Soto", dni: "70000004", celular: "900000004", fecha_nacimiento: "1995-02-03", genero: "femenino", acepta_promociones: false } },
  { id: ID(5), email: "diego.campos@demo.test", password: "demo1234", user_metadata: { nombre: "Diego", apellidos: "Campos", dni: "70000005", celular: "900000005", fecha_nacimiento: "1992-11-21", genero: "masculino", acepta_promociones: true } },
  { id: ID(6), email: "lucia.fernandez@demo.test", password: "demo1234", user_metadata: { nombre: "Lucía", apellidos: "Fernández", dni: "70000006", celular: "900000006", fecha_nacimiento: "2000-07-09", genero: "femenino", acepta_promociones: true } },
  { id: ID(7), email: "mateo.ramos@demo.test", password: "demo1234", user_metadata: { nombre: "Mateo", apellidos: "Ramos", dni: "70000007", celular: "900000007", fecha_nacimiento: "1989-09-30", genero: "masculino", acepta_promociones: false } },
];

const PERSONAL = [
  { id: ID(2), email: CUENTAS_DEMO.admin.email, password: CUENTAS_DEMO.admin.password, user_metadata: { nombre: "Admin", apellidos: "Demo" }, rol: "admin" },
  { id: ID(3), email: CUENTAS_DEMO.boleteria.email, password: CUENTAS_DEMO.boleteria.password, user_metadata: { nombre: "Boletería", apellidos: "Demo" }, rol: "boleteria" },
];

export function semilla() {
  const hoy = fechaLima();
  const azar = crearAzar(20260101);

  const peliculas = PELICULAS.map(([id, titulo, genero, clasificacion, descripcion, matiz, conBanner, diasEstreno], i) => ({
    id,
    titulo,
    genero,
    clasificacion,
    descripcion,
    poster_url: cartel(titulo, genero, matiz),
    banner_url: conBanner ? banner(titulo, genero, matiz) : null,
    trailer_url: null,
    fecha_estreno: diasEstreno === null ? null : sumarDias(hoy, -diasEstreno),
    orden: i + 1,
    activa: true,
  }));

  const funciones = FUNCIONES.map(([pelicula_id, id, hora, sala_id, precio]) => ({ pelicula_id, id, hora, sala_id, precio, activa: true }));

  // Compras de la última semana, para que el panel tenga ventas y ocupación desde el inicio.
  const compras = [];
  const compraAsientos = [];
  const tomados = new Set();
  const dueños = [...CLIENTES];
  let n = 0;

  const registrarCompra = ({ dueno, funcion, fecha, creadaEn, usada }) => {
    const pelicula = peliculas.find((p) => p.id === funcion.pelicula_id);
    const sala = SALAS.find((s) => s.id === funcion.sala_id);
    const cantidad = 1 + Math.floor(azar() * 4);
    const asientos = [];
    for (let intentos = 0; asientos.length < cantidad && intentos < 60; intentos++) {
      const fila = sala.filas[Math.floor(azar() * sala.filas.length)];
      const numero = 1 + Math.floor(azar() * sala.asientos_por_fila);
      const asiento = `${fila}${numero}`;
      const clave = `${funcion.pelicula_id}|${funcion.id}|${fecha}|${asiento}`;
      if (tomados.has(clave) || asientos.includes(asiento)) continue;
      tomados.add(clave);
      asientos.push(asiento);
    }
    if (!asientos.length) return;
    n += 1;
    const id = ID(1000 + n);
    compras.push({
      id,
      user_id: dueno.id,
      codigo: (0x1a2b3c4d + n * 7919).toString(16).toUpperCase().slice(0, 8).padStart(8, "0"),
      pelicula_id: pelicula.id,
      titulo: pelicula.titulo,
      funcion_id: funcion.id,
      hora: funcion.hora,
      sala: sala.nombre,
      asientos,
      total: funcion.precio * asientos.length,
      fecha,
      created_at: creadaEn,
      usada,
      usada_en: usada ? creadaEn : null,
    });
    for (const asiento of asientos) compraAsientos.push({ compra_id: id, pelicula_id: pelicula.id, funcion_id: funcion.id, fecha, asiento });
  };

  for (let atras = 6; atras >= 0; atras--) {
    const dia = sumarDias(hoy, -atras);
    const cuantas = 2 + (atras % 3);
    for (let k = 0; k < cuantas; k++) {
      const funcion = funciones[(atras * 3 + k * 5) % funciones.length];
      const dueno = dueños[(atras + k) % dueños.length];
      const hora = String(10 + k * 3).padStart(2, "0");
      // Las compras de hoy son para hoy y mañana; las anteriores, para su propio día.
      const fecha = atras === 0 ? (k % 2 ? sumarDias(hoy, 1) : hoy) : dia;
      registrarCompra({
        dueno,
        funcion,
        fecha,
        creadaEn: new Date(`${dia}T${hora}:20:00-05:00`).toISOString(),
        usada: fecha < hoy,
      });
    }
  }

  return {
    tablas: {
      salas: SALAS,
      peliculas,
      funciones,
      compras,
      compra_asientos: compraAsientos,
      personal: PERSONAL.map((p) => ({ user_id: p.id, rol: p.rol, created_at: new Date().toISOString() })),
      reclamos: [],
    },
    usuarios: [...CLIENTES, ...PERSONAL].map(({ rol: _rol, ...u }) => ({ ...u, created_at: "2026-01-01T00:00:00.000Z" })),
  };
}
