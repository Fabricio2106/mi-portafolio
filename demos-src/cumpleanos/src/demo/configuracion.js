// Registro de invitados (demo): tablas, reglas y datos de partida, a partir de supabase/schema.sql
// del sistema real. Todos los datos son ficticios.
import { ErrorDemo } from "../../../compartido/supabase-simulado.js";

export const CORREO_ADMIN = "admin@demo.test";

const ID = (n) => `${n.toString(16).padStart(8, "0")}-0000-4000-8000-000000000000`;
const ID_ADMIN = ID(1);
export const ID_EVENTO_DEMO = ID(0xe01);

const DIA = 86400000;
const enDias = (dias, hora = 16) => {
  const d = new Date(Date.now() + dias * DIA);
  const fecha = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(d);
  return new Date(`${fecha}T${String(hora).padStart(2, "0")}:00:00-05:00`).toISOString();
};
const hace = (dias, horas = 0) => new Date(Date.now() - dias * DIA - horas * 3600000).toISOString();

// [id, nombre, fecha, lugar, distrito, activo, edad que cumple]
const EVENTOS = [
  [ID_EVENTO_DEMO, "Cumpleaños de Sofía", enDias(10), "Av. Ejemplo 123", "Miraflores", true, 8],
  [ID(0xe02), "Fiesta de Mateo", enDias(24, 15), "Jr. Muestra 456", "Surco", true, 5],
  [ID(0xe03), "Cumpleaños de la abuela Rosa", enDias(-20, 13), "Calle Demo 789", "Barranco", false, 70],
];

// [evento, nombre, edad, celular, días atrás]
const INVITADOS = [
  [0, "Camila Rojas", 8, "900000101", 6], [0, "Diego Campos", 9, "900000102", 6], [0, "Lucía Fernández", 7, "900000103", 5],
  [0, "Mateo Ramos", 8, null, 4], [0, "Valeria Soto", 34, "900000105", 3], [0, "Andrés Paredes", 38, "900000106", 3],
  [0, "Renata Quispe", 6, null, 2], [0, "Joaquín Vega", 9, "900000108", 1], [0, "Isabella Torres", 8, "900000109", 0],
  [1, "Emilia Salazar", 5, "900000201", 5], [1, "Thiago Mendoza", 4, null, 3], [1, "Martina Cruz", 6, "900000203", 1],
  [2, "Rosa Delgado", 70, null, 25], [2, "Julio Herrera", 72, "900000302", 25], [2, "Elena Castro", 66, "900000303", 24],
];

const esAdmin = (ctx) => {
  const u = ctx.estado.usuarios.find((x) => x.id === ctx.uid());
  return u?.email?.toLowerCase() === CORREO_ADMIN;
};

const rls = (tablaNombre) => new ErrorDemo(`new row violates row-level security policy for table "${tablaNombre}"`, "42501");
const unica = (restriccion) => new ErrorDemo(`duplicate key value violates unique constraint "${restriccion}"`, "23505");

function semilla() {
  return {
    tablas: {
      events: EVENTOS.map(([id, name, event_date, place, district, active, birthday_age], i) => ({
        id, name, event_date, place, district, active, owner_id: ID_ADMIN, birthday_age, created_at: hace([3, 9, 40][i]),
      })),
      guests: INVITADOS.map(([evento, full_name, age, phone, dias], i) => ({
        id: ID(0x100 + i), event_id: EVENTOS[evento][0], full_name, age, phone, created_at: hace(dias, 2 + (i % 7)),
      })),
    },
    usuarios: [
      { id: ID_ADMIN, email: CORREO_ADMIN, password: "demo1234", user_metadata: {}, created_at: "2026-01-01T00:00:00.000Z" },
    ],
  };
}

export const configuracion = {
  nombre: "cumpleanos",
  version: 1,
  semilla,
  // El enlace del evento se abre en otra pestaña: las pestañas de la demo se pasan los datos.
  compartirPestanas: true,
  alInsertar: {
    // Como en la base: solo el administrador crea eventos, y quedan a su nombre.
    events: (fila, ctx) => {
      if (!esAdmin(ctx)) throw rls("events");
      if (fila.birthday_age != null && !(fila.birthday_age >= 1 && fila.birthday_age <= 120)) {
        throw new ErrorDemo('new row for relation "events" violates check constraint', "23514");
      }
      return { id: ctx.uuid(), active: true, district: null, place: null, event_date: null, birthday_age: null, ...fila, owner_id: ctx.uid(), created_at: new Date().toISOString() };
    },
    // Cualquiera se registra, pero solo en eventos activos; nombre y celular no pueden repetirse en el evento.
    guests: (fila, ctx) => {
      const evento = ctx.tabla("events").find((e) => e.id === fila.event_id && e.active);
      if (!evento) throw rls("guests");
      const nombre = String(fila.full_name ?? "").trim();
      if (nombre.length < 3 || nombre.length > 120) throw new ErrorDemo('new row for relation "guests" violates check constraint', "23514");
      if (!Number.isInteger(fila.age) || fila.age < 0 || fila.age > 120) throw new ErrorDemo('new row for relation "guests" violates check constraint', "23514");
      if (fila.phone != null && !/^[0-9]{9}$/.test(fila.phone)) throw new ErrorDemo('new row for relation "guests" violates check constraint', "23514");
      const delEvento = ctx.tabla("guests").filter((g) => g.event_id === fila.event_id);
      if (fila.phone != null && delEvento.some((g) => g.phone === fila.phone)) throw unica("guests_event_id_phone_key");
      if (delEvento.some((g) => g.full_name.trim().toLowerCase() === nombre.toLowerCase())) throw unica("guests_event_name_uniq");
      return { id: ctx.uuid(), phone: null, ...fila, full_name: nombre, created_at: new Date().toISOString() };
    },
  },
  // Reglas de lectura (hacen de RLS): el público ve solo eventos activos y nadie sin sesión ve la lista de invitados.
  lectura: {
    events: (fila, ctx) => fila.active || (esAdmin(ctx) && fila.owner_id === ctx.uid()),
    guests: (fila, ctx) => {
      const evento = ctx.tabla("events").find((e) => e.id === fila.event_id);
      return esAdmin(ctx) && evento?.owner_id === ctx.uid();
    },
  },
};
