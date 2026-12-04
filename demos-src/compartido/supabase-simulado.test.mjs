// Pruebas del cliente simulado. Se ejecutan con: node --test demos-src/compartido/
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { crearSupabaseSimulado } from "./supabase-simulado.js";

// localStorage mínimo para Node.
const almacen = new Map();
globalThis.localStorage = {
  getItem: (k) => almacen.get(k) ?? null,
  setItem: (k, v) => almacen.set(k, String(v)),
  removeItem: (k) => almacen.delete(k),
};
globalThis.location = { reload() {} };

let n = 0;
const nuevo = (extra = {}) =>
  crearSupabaseSimulado({
    nombre: `prueba${n++}`,
    version: 1,
    relaciones: {
      peliculas: { funciones: { tabla: "funciones", local: "id", remota: "pelicula_id", muchos: true } },
      funciones: { peliculas: { tabla: "peliculas", local: "pelicula_id", remota: "id", muchos: false } },
      pedidos: { perfiles: { tabla: "perfiles", local: "id_usuario", remota: "id", muchos: false } },
    },
    autoincremento: { pedidos: "id" },
    lectura: { secretos: (f, ctx) => f.dueno === ctx.uid() },
    semilla: () => ({
      tablas: {
        peliculas: [
          { id: "a", titulo: "A", activa: true, orden: 2 },
          { id: "b", titulo: "B", activa: true, orden: 1 },
          { id: "c", titulo: "C", activa: false, orden: 3 },
        ],
        funciones: [
          { pelicula_id: "a", id: "f1", hora: "20:00", activa: true },
          { pelicula_id: "a", id: "f2", hora: "18:00", activa: true },
          { pelicula_id: "b", id: "f1", hora: "19:00", activa: true },
        ],
        perfiles: [
          { id: "u1", rol: "cliente" },
          { id: "u2", rol: "admin" },
        ],
        pedidos: [
          { id: 1, id_usuario: "u1", total: 10 },
          { id: 2, id_usuario: "u2", total: 20 },
        ],
        secretos: [{ id: 1, dueno: "u1" }, { id: 2, dueno: "otro" }],
      },
      usuarios: [{ id: "u1", email: "demo@demo.test", password: "1234", user_metadata: { nombre: "Demo" }, created_at: "2026-01-01" }],
    }),
    rpc: {
      suma: ({ a, b }) => a + b,
      falla: () => {
        throw new Error("Algo salió mal");
      },
    },
    ...extra,
  });

beforeEach(() => almacen.clear());

test("select con relación, filtro y orden", async () => {
  const { cliente } = nuevo();
  const { data, error } = await cliente.from("peliculas").select("*, funciones(*)").eq("activa", true).order("orden");
  assert.equal(error, null);
  assert.deepEqual(data.map((p) => p.id), ["b", "a"]);
  assert.equal(data[1].funciones.length, 2);
});

test("select con relación de muchos a uno y orden múltiple", async () => {
  const { cliente } = nuevo();
  const { data } = await cliente.from("funciones").select("*, peliculas(titulo)").order("pelicula_id").order("hora");
  assert.deepEqual(data.map((f) => `${f.pelicula_id}${f.hora}`), ["a18:00", "a20:00", "b19:00"]);
  assert.deepEqual(data[0].peliculas, { titulo: "A" });
});

test("conteo con head y filtro sobre la relación (!inner)", async () => {
  const { cliente } = nuevo();
  const r = await cliente.from("pedidos").select("*, perfiles!inner(rol)", { count: "exact", head: true }).neq("perfiles.rol", "admin");
  assert.equal(r.count, 1);
  assert.equal(r.data, null);
});

test("select multilínea con espacio antes del paréntesis de la relación", async () => {
  const { cliente } = nuevo();
  const { data, error } = await cliente.from("pedidos").select(`
    *,
    perfiles!inner (
      rol
    )
  `);
  assert.equal(error, null);
  assert.ok(data.length > 0 && data.every((p) => p.perfiles && "rol" in p.perfiles));
});

test("columnas elegidas, limit y orden descendente", async () => {
  const { cliente } = nuevo();
  const { data } = await cliente.from("pedidos").select("id").order("id", { ascending: false }).limit(1);
  assert.deepEqual(data, [{ id: 2 }]);
});

test("single y maybeSingle", async () => {
  const { cliente } = nuevo();
  assert.equal((await cliente.from("peliculas").select("*").eq("id", "a").single()).data.titulo, "A");
  assert.equal((await cliente.from("peliculas").select("*").eq("id", "zzz").maybeSingle()).data, null);
  const malo = await cliente.from("peliculas").select("*").eq("id", "zzz").single();
  assert.equal(malo.error.code, "PGRST116");
});

test("insert con autoincremento y retorno", async () => {
  const { cliente } = nuevo();
  const { data } = await cliente.from("pedidos").insert([{ id_usuario: "u1", total: 5 }]).select().single();
  assert.equal(data.id, 3);
  assert.equal((await cliente.from("pedidos").select("*")).data.length, 3);
});

test("update, upsert y delete", async () => {
  const { cliente } = nuevo();
  await cliente.from("pedidos").update({ total: 99 }).eq("id", 1);
  assert.equal((await cliente.from("pedidos").select("*").eq("id", 1).single()).data.total, 99);
  await cliente.from("perfiles").upsert({ id: "u1", rol: "vip" }, { onConflict: "id" });
  await cliente.from("perfiles").upsert({ id: "u9", rol: "nuevo" }, { onConflict: "id" });
  const perfiles = (await cliente.from("perfiles").select("*")).data;
  assert.equal(perfiles.length, 3);
  assert.equal(perfiles.find((p) => p.id === "u1").rol, "vip");
  await cliente.from("pedidos").delete().eq("id", 2);
  assert.equal((await cliente.from("pedidos").select("*")).data.length, 1);
});

test("los resultados son copias: modificarlos no cambia los datos", async () => {
  const { cliente } = nuevo();
  const { data } = await cliente.from("peliculas").select("*").eq("id", "a").single();
  data.titulo = "CAMBIADO";
  assert.equal((await cliente.from("peliculas").select("*").eq("id", "a").single()).data.titulo, "A");
});

test("rpc devuelve datos y errores", async () => {
  const { cliente } = nuevo();
  assert.equal((await cliente.rpc("suma", { a: 2, b: 3 })).data, 5);
  assert.equal((await cliente.rpc("falla")).error.message, "Algo salió mal");
  assert.equal((await cliente.rpc("no_existe")).error.code, "PGRST202");
});

test("sesión: ingreso, error, registro, cierre y actualización", async () => {
  const { cliente } = nuevo();
  const eventos = [];
  cliente.auth.onAuthStateChange((e) => eventos.push(e));
  assert.equal((await cliente.auth.signInWithPassword({ email: "demo@demo.test", password: "mal" })).error.message, "Invalid login credentials");
  assert.ok((await cliente.auth.signInWithPassword({ email: " DEMO@demo.test ", password: "1234" })).data.session);
  assert.equal((await cliente.auth.getSession()).data.session.user.email, "demo@demo.test");
  assert.equal((await cliente.auth.signUp({ email: "demo@demo.test", password: "x" })).error.message, "User already registered");
  await cliente.auth.updateUser({ data: { apellidos: "Prueba" } });
  assert.equal((await cliente.auth.getUser()).data.user.user_metadata.apellidos, "Prueba");
  await cliente.auth.signOut();
  assert.equal((await cliente.auth.getSession()).data.session, null);
  const reg = await cliente.auth.signUp({ email: "otro@demo.test", password: "abcd", options: { data: { nombre: "Otro" } } });
  assert.equal(reg.data.user.user_metadata.nombre, "Otro");
  await new Promise((r) => setTimeout(r, 5));
  assert.ok(eventos.includes("INITIAL_SESSION"));
  assert.ok(eventos.includes("SIGNED_IN") && eventos.includes("SIGNED_OUT") && eventos.includes("USER_UPDATED"));
});

test("reglas de lectura según quién tiene la sesión", async () => {
  const { cliente } = nuevo();
  assert.equal((await cliente.from("secretos").select("*")).data.length, 0);
  await cliente.auth.signInWithPassword({ email: "demo@demo.test", password: "1234" });
  assert.deepEqual((await cliente.from("secretos").select("*")).data.map((s) => s.id), [1]);
});

test("por defecto no se guarda nada: otro cliente parte de los datos iniciales", async () => {
  const config = { nombre: "sin-persistencia", version: 1 };
  const a = nuevo(config);
  await a.cliente.from("pedidos").insert([{ id_usuario: "u1", total: 7 }]);
  assert.equal(almacen.size, 0);
  const b = nuevo(config);
  assert.equal((await b.cliente.from("pedidos").select("*")).data.length, 2);
});

test("con persistir: true los datos se guardan y se recuperan al volver a crear el cliente", async () => {
  const config = { nombre: "persistencia", version: 1, persistir: true };
  const a = nuevo(config);
  await a.cliente.from("pedidos").insert([{ id_usuario: "u1", total: 7 }]);
  const b = nuevo(config);
  assert.equal((await b.cliente.from("pedidos").select("*")).data.length, 3);
  const c = nuevo({ ...config, version: 2 });
  assert.equal((await c.cliente.from("pedidos").select("*")).data.length, 2);
});

test("__demo.entrar inicia sesión sin contraseña y avisa a los oyentes", async () => {
  const { cliente } = nuevo({ semilla: () => ({ tablas: {}, usuarios: [{ id: "u1", email: "demo@demo.test", password: "1234", user_metadata: {} }] }) });
  const eventos = [];
  cliente.auth.onAuthStateChange((e) => eventos.push(e));
  assert.equal(globalThis.__demo.entrar("DEMO@demo.test"), true);
  assert.equal(globalThis.__demo.entrar("nadie@demo.test"), false);
  assert.equal((await cliente.auth.getUser()).data.user.email, "demo@demo.test");
  assert.ok(eventos.includes("SIGNED_IN"));
});

test("compartirPestanas: una pestaña nueva recibe los datos de la que ya estaba abierta", async () => {
  const config = { nombre: "pestanas", version: 1, compartirPestanas: true };
  const a = nuevo(config);
  await a.cliente.from("pedidos").insert([{ id_usuario: "u1", total: 99 }]);
  const b = nuevo(config); // pestaña nueva: pide los datos a la primera
  assert.equal((await b.cliente.from("pedidos").select("*")).data.length, 3);
  await b.cliente.from("pedidos").insert([{ id_usuario: "u1", total: 5 }]); // y los cambios se difunden
  await new Promise((r) => setTimeout(r, 20));
  assert.equal((await a.cliente.from("pedidos").select("*")).data.length, 4);
  assert.equal(almacen.size, 0); // nada se guarda en disco
});

test("canales: difusión entre canales y cambios de tabla", async () => {
  const { cliente } = nuevo();
  const recibidos = [];
  cliente.channel("sala").on("broadcast", { event: "compra" }, () => recibidos.push("difusion")).subscribe();
  cliente.channel("cartelera").on("postgres_changes", { event: "*", table: "pedidos" }, (c) => recibidos.push(c.eventType)).subscribe();
  const otro = cliente.channel("sala");
  await otro.subscribe();
  await otro.send({ type: "broadcast", event: "compra", payload: {} });
  await cliente.from("pedidos").insert([{ id_usuario: "u1", total: 1 }]);
  assert.deepEqual(recibidos, ["difusion", "INSERT"]);
});
