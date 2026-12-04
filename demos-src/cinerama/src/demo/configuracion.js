// Cinerama (demo): tablas, relaciones y funciones del servidor, reescritas en JavaScript a partir
// de backend/supabase/*.sql del sistema real. Todos los datos son ficticios.
import { ErrorDemo } from "../../../compartido/supabase-simulado.js";
import { fechaLima, horaLima, sumarDias } from "./fechas.js";
import { semilla } from "./semilla.js";

const soloPersonal = (ctx, mensaje = "No tienes permiso para ver esto") => {
  const rol = rolDe(ctx);
  if (!rol) throw new ErrorDemo(mensaje, "42501");
  return rol;
};

const rolDe = (ctx) => {
  const uid = ctx.uid();
  return ctx.tabla("personal").find((p) => p.user_id === uid)?.rol ?? null;
};

// Igual que el SQL: el nombre del cliente sale de los datos de su cuenta, o de su correo.
const nombreCliente = (ctx, userId) => {
  const u = ctx.estado.usuarios.find((x) => x.id === userId);
  if (!u) return null;
  const m = u.user_metadata ?? {};
  const nombre = `${m.nombre ?? ""} ${m.apellidos ?? ""}`.trim();
  return nombre || u.email;
};

const filaPanel = (ctx, c) => ({
  codigo: c.codigo,
  cliente: nombreCliente(ctx, c.user_id),
  pelicula: c.titulo,
  fecha: c.fecha,
  hora: c.hora,
  sala: c.sala,
  asientos: c.asientos,
  total: c.total,
  usada: c.usada,
  creada_en: c.created_at,
});

const ocupados = (ctx, peliculaId, funcionId, fecha) =>
  ctx
    .tabla("compra_asientos")
    .filter((a) => a.pelicula_id === peliculaId && a.funcion_id === funcionId && a.fecha === fecha)
    .map((a) => a.asiento);

const rpc = {
  asientos_ocupados: ({ p_pelicula_id, p_funcion_id, p_fecha }, ctx) =>
    ocupados(ctx, p_pelicula_id, p_funcion_id, p_fecha ?? fechaLima()),

  crear_compra: ({ p_pelicula_id, p_funcion_id, p_asientos, p_fecha }, ctx) => {
    const uid = ctx.uid();
    if (!uid) throw new ErrorDemo("Debes iniciar sesión para comprar");
    const hoy = fechaLima();
    if (!p_fecha || p_fecha < hoy || p_fecha > sumarDias(hoy, 6)) throw new ErrorDemo("La fecha elegida no está disponible");
    if (!Array.isArray(p_asientos) || p_asientos.length === 0) throw new ErrorDemo("Elige al menos una butaca");
    if (new Set(p_asientos).size !== p_asientos.length) throw new ErrorDemo("Hay butacas repetidas");

    const pelicula = ctx.tabla("peliculas").find((p) => p.id === p_pelicula_id && p.activa);
    const funcion = ctx.tabla("funciones").find((f) => f.pelicula_id === p_pelicula_id && f.id === p_funcion_id && f.activa);
    if (!pelicula || !funcion) throw new ErrorDemo("La función no está disponible");
    if (p_fecha === hoy && funcion.hora <= horaLima()) {
      throw new ErrorDemo("Esa función de hoy ya empezó. Elige otro horario o fecha");
    }

    const sala = ctx.tabla("salas").find((s) => s.id === funcion.sala_id);
    for (const a of p_asientos) {
      if (!/^[A-Z][0-9]{1,2}$/.test(a)) throw new ErrorDemo(`La butaca ${a} no es válida`);
      const numero = Number(a.slice(1));
      if (!sala.filas.includes(a[0]) || numero < 1 || numero > sala.asientos_por_fila) {
        throw new ErrorDemo(`La butaca ${a} no existe en la sala`);
      }
    }
    const tomadas = new Set(ocupados(ctx, pelicula.id, funcion.id, p_fecha));
    for (const a of p_asientos) if (tomadas.has(a)) throw new ErrorDemo(`La butaca ${a} ya no está disponible`);

    const compra = {
      id: ctx.uuid(),
      user_id: uid,
      codigo: ctx.uuid().replace(/-/g, "").slice(0, 8).toUpperCase(),
      pelicula_id: pelicula.id,
      titulo: pelicula.titulo,
      funcion_id: funcion.id,
      hora: funcion.hora,
      sala: sala.nombre,
      asientos: p_asientos,
      total: funcion.precio * p_asientos.length,
      fecha: p_fecha,
      created_at: new Date().toISOString(),
      usada: false,
      usada_en: null,
    };
    ctx.tabla("compras").push(compra);
    for (const asiento of p_asientos) {
      ctx.tabla("compra_asientos").push({ compra_id: compra.id, pelicula_id: pelicula.id, funcion_id: funcion.id, fecha: p_fecha, asiento });
    }
    return compra;
  },

  registrar_reclamo: (d, ctx) => {
    const obligatorios = ["p_tipo", "p_nombre", "p_tipo_documento", "p_numero_documento", "p_correo", "p_detalle"];
    if (obligatorios.some((k) => !String(d[k] ?? "").trim())) throw new ErrorDemo("Faltan datos del reclamo");
    const doc = String(d.p_numero_documento).trim();
    if (doc.length < 5 || doc.length > 20) throw new ErrorDemo("El número de documento no es válido");
    const lista = ctx.tabla("reclamos");
    const id = lista.reduce((m, r) => Math.max(m, r.id), 0) + 1;
    lista.push({ id, creado_en: new Date().toISOString(), tipo: d.p_tipo, nombre: String(d.p_nombre).trim(), correo: String(d.p_correo).trim(), detalle: d.p_detalle });
    return id;
  },

  rol_personal: (_args, ctx) => rolDe(ctx),

  panel_compras: ({ p_limite = 200 } = {}, ctx) => {
    soloPersonal(ctx);
    const tope = Math.max(Math.min(Number(p_limite) || 200, 500), 1);
    return [...ctx.tabla("compras")]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, tope)
      .map((c) => filaPanel(ctx, c));
  },

  panel_buscar_compra: ({ p_codigo }, ctx) => {
    soloPersonal(ctx);
    const codigo = String(p_codigo ?? "").trim().toUpperCase();
    const c = ctx.tabla("compras").find((x) => x.codigo === codigo);
    return c ? [filaPanel(ctx, c)] : [];
  },

  panel_marcar_usada: ({ p_codigo }, ctx) => {
    soloPersonal(ctx, "No tienes permiso para hacer esto");
    const codigo = String(p_codigo ?? "").trim().toUpperCase();
    const c = ctx.tabla("compras").find((x) => x.codigo === codigo);
    if (!c) throw new ErrorDemo("No existe esa entrada");
    if (c.usada) throw new ErrorDemo("Esa entrada ya fue usada");
    c.usada = true;
    c.usada_en = new Date().toISOString();
    return [filaPanel(ctx, c)];
  },

  panel_ventas_semana: (_args, ctx) => {
    soloPersonal(ctx);
    const hoy = fechaLima();
    return Array.from({ length: 7 }, (_, i) => sumarDias(hoy, i - 6)).map((dia) => {
      const delDia = ctx.tabla("compras").filter((c) => fechaLima(new Date(c.created_at)) === dia);
      return {
        dia,
        entradas: delDia.reduce((s, c) => s + c.asientos.length, 0),
        ingresos: delDia.reduce((s, c) => s + c.total, 0),
      };
    });
  },

  panel_top_peliculas: (_args, ctx) => {
    soloPersonal(ctx);
    const desde = sumarDias(fechaLima(), -7);
    const porTitulo = new Map();
    for (const c of ctx.tabla("compras")) {
      if (fechaLima(new Date(c.created_at)) <= desde) continue;
      const fila = porTitulo.get(c.titulo) ?? { titulo: c.titulo, entradas: 0, ingresos: 0 };
      fila.entradas += c.asientos.length;
      fila.ingresos += c.total;
      porTitulo.set(c.titulo, fila);
    }
    return [...porTitulo.values()].sort((a, b) => b.entradas - a.entradas).slice(0, 4);
  },

  panel_ocupacion_hoy: (_args, ctx) => {
    soloPersonal(ctx);
    const hoy = fechaLima();
    const cuenta = new Map();
    for (const a of ctx.tabla("compra_asientos")) {
      if (a.fecha !== hoy) continue;
      const k = `${a.pelicula_id}|${a.funcion_id}`;
      cuenta.set(k, (cuenta.get(k) ?? 0) + 1);
    }
    return [...cuenta.entries()].map(([k, ocupadas]) => {
      const [pelicula_id, funcion_id] = k.split("|");
      return { pelicula_id, funcion_id, ocupadas };
    });
  },
};

export const configuracion = {
  nombre: "cinerama",
  version: 1,
  semilla,
  autoincremento: {},
  relaciones: {
    peliculas: { funciones: { tabla: "funciones", local: "id", remota: "pelicula_id", muchos: true } },
    funciones: { peliculas: { tabla: "peliculas", local: "pelicula_id", remota: "id", muchos: false } },
  },
  // Reglas de lectura (hacen de RLS): cada persona solo ve sus propias compras.
  lectura: { compras: (fila, ctx) => fila.user_id === ctx.uid() },
  rpc,
};
