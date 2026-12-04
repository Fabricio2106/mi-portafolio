// Cliente de Supabase simulado para las demos del portafolio.
//
// Imita la parte de la API de `@supabase/supabase-js` que usan las aplicaciones (consultas
// con filtros y relaciones, funciones del servidor, sesión, almacenamiento y canales), pero
// trabaja solo en la memoria de la página de quien prueba la demo. No hay servidor, no se envían
// datos a ningún lado y no se guarda nada: al recargar, vuelve al estado inicial. Todos los datos de las demos son ficticios.
//
// Las contraseñas de las cuentas de prueba son de mentira y solo viven en la memoria de la página.

export class ErrorDemo extends Error {
  constructor(message, code = "P0001") {
    super(message);
    this.code = code;
  }
}

const uuid = () =>
  globalThis.crypto?.randomUUID?.() ??
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });

const copia = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

// "a, b(c, d), e" → ["a", "b(c, d)", "e"] (separa solo por las comas de primer nivel).
const separarPrimerNivel = (texto) => {
  const partes = [];
  let nivel = 0;
  let actual = "";
  for (const c of texto) {
    if (c === "(") nivel++;
    if (c === ")") nivel--;
    if (c === "," && nivel === 0) {
      partes.push(actual.trim());
      actual = "";
    } else actual += c;
  }
  if (actual.trim()) partes.push(actual.trim());
  return partes;
};

// "*, funciones(*)" → [{ todo: true }, { rel: "funciones", cols: "*", inner: false }]
const leerSeleccion = (texto = "*") =>
  separarPrimerNivel(texto).map((parte) => {
    const m = parte.match(/^([\w]+)(!inner)?\s*\((.*)\)$/s);
    if (m) return { rel: m[1], inner: Boolean(m[2]), cols: m[3].trim() || "*" };
    if (parte === "*") return { todo: true };
    return { col: parte };
  });

const comparar = (a, b) => {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  return a > b ? 1 : -1;
};

const cumple = (valor, op, esperado) => {
  switch (op) {
    case "eq":
      return valor === esperado || (valor != null && esperado != null && String(valor) === String(esperado));
    case "neq":
      return !cumple(valor, "eq", esperado);
    case "in":
      return esperado.some((e) => cumple(valor, "eq", e));
    case "gt":
      return valor > esperado;
    case "gte":
      return valor >= esperado;
    case "lt":
      return valor < esperado;
    case "lte":
      return valor <= esperado;
    case "is":
      return esperado === null ? valor === null || valor === undefined : valor === esperado;
    case "ilike":
    case "like": {
      const re = new RegExp(`^${String(esperado).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*")}$`, op === "ilike" ? "i" : "");
      return re.test(String(valor ?? ""));
    }
    default:
      throw new ErrorDemo(`Operador no soportado en la demo: ${op}`, "DEMO0");
  }
};

/**
 * @param {object} config
 * @param {string} config.nombre            Identifica la demo en localStorage.
 * @param {number} config.version           Si cambia, se descartan los datos guardados y se parte de la semilla.
 * @param {() => object} config.semilla     Devuelve { tablas, usuarios } con los datos iniciales.
 * @param {object} [config.relaciones]      { tabla: { nombreRelacion: { tabla, local, remota, muchos } } }
 * @param {object} [config.autoincremento]  { tabla: "columna" } con número entero que crece solo.
 * @param {object} [config.alInsertar]      { tabla: (fila, ctx) => filaCompleta } para valores por defecto.
 * @param {object} [config.lectura]         { tabla: (fila, ctx) => boolean } hace de reglas RLS al leer.
 * @param {object} [config.rpc]             { nombre: (args, ctx) => resultado } funciones del servidor.
 * @param {boolean} [config.compartirPestanas]  Si es true, las pestañas abiertas de la demo se comparten los datos (solo en memoria).
 * @param {boolean} [config.persistir]      Si es true, guarda los datos en localStorage. Por defecto no guarda nada:
 *                                          al recargar la página la demo vuelve a los datos iniciales.
 */
export function crearSupabaseSimulado(config) {
  const {
    nombre,
    version,
    semilla,
    relaciones = {},
    autoincremento = {},
    alInsertar = {},
    lectura = {},
    rpc: funciones = {},
    persistir = false,
    compartirPestanas = false,
  } = config;

  const clave = `demo:${nombre}:v${version}`;

  // ── Estado persistente ──────────────────────────────────────────────────────
  let estado = null;
  if (persistir) {
    try {
      estado = JSON.parse(localStorage.getItem(clave) ?? "null");
    } catch {
      estado = null;
    }
  } else {
    // Sin persistencia no se guarda nada; se limpia lo que dejaron versiones anteriores de la demo.
    try {
      localStorage.removeItem(clave);
    } catch {
      /* sin acceso al almacenamiento */
    }
  }
  if (!estado) {
    estado = { tablas: {}, usuarios: [], sesionId: null, archivos: {}, ...copia(semilla()) };
    estado.sesionId = null;
  }

  // Con `compartirPestanas`, las pestañas abiertas de la demo se pasan los datos (sin guardarlos en
  // ningún lado): sirve, por ejemplo, para abrir el enlace de un evento en otra pestaña.
  let canalPestanas = null;
  const idPestana = uuid();
  const sinSesion = () => {
    const { sesionId: _sesion, ...resto } = estado;
    return copia(resto);
  };

  const guardar = () => {
    canalPestanas?.postMessage({ de: idPestana, tipo: "cambio", estado: sinSesion() });
    if (!persistir) return;
    try {
      localStorage.setItem(clave, JSON.stringify(estado));
    } catch {
      /* sin espacio: la demo sigue funcionando en memoria */
    }
  };
  guardar();

  // Las consultas esperan a este aviso: una pestaña nueva primero pide los datos a las demás.
  let listo = Promise.resolve();
  if (compartirPestanas && typeof BroadcastChannel !== "undefined") {
    canalPestanas = new BroadcastChannel(clave);
    canalPestanas.unref?.(); // solo Node: no mantiene vivo el proceso
    listo = new Promise((resolver) => {
      const plazo = setTimeout(resolver, 250);
      canalPestanas.addEventListener("message", ({ data: m }) => {
        if (!m || m.de === idPestana) return;
        if (m.tipo === "hola") {
          canalPestanas.postMessage({ de: idPestana, para: m.de, tipo: "cambio", estado: sinSesion() });
        } else if (m.tipo === "cambio" && (!m.para || m.para === idPestana)) {
          Object.assign(estado, m.estado);
          if (m.para === idPestana) {
            clearTimeout(plazo);
            resolver();
          }
        }
      });
      canalPestanas.postMessage({ de: idPestana, tipo: "hola" });
    });
  }

  const tabla = (nombreTabla) => {
    if (!estado.tablas[nombreTabla]) estado.tablas[nombreTabla] = [];
    return estado.tablas[nombreTabla];
  };

  const usuarioActual = () => estado.usuarios.find((u) => u.id === estado.sesionId) ?? null;
  const publico = (u) => ({
    id: u.id,
    email: u.email,
    user_metadata: copia(u.user_metadata ?? {}),
    app_metadata: {},
    aud: "authenticated",
    role: "authenticated",
    created_at: u.created_at,
  });

  const ctx = {
    get estado() {
      return estado;
    },
    tabla,
    uuid,
    guardar,
    ahora: () => new Date(),
    usuario: usuarioActual,
    uid: () => usuarioActual()?.id ?? null,
    error: (mensaje, codigo) => new ErrorDemo(mensaje, codigo),
  };

  // ── Canales (tiempo real) ───────────────────────────────────────────────────
  const canales = new Set();
  const emitirCambio = (nombreTabla, eventType, nuevo, viejo) => {
    for (const c of canales) {
      for (const h of c.cambios) {
        if (h.table === nombreTabla && (h.event === "*" || h.event === eventType)) {
          h.cb({ eventType, table: nombreTabla, schema: "public", new: copia(nuevo ?? {}), old: copia(viejo ?? {}) });
        }
      }
    }
  };

  const crearCanal = (nombreCanal) => {
    const canal = {
      nombre: nombreCanal,
      cambios: [],
      difusiones: [],
      on(tipo, filtro, cb) {
        if (tipo === "postgres_changes") canal.cambios.push({ event: filtro.event ?? "*", table: filtro.table, cb });
        if (tipo === "broadcast") canal.difusiones.push({ event: filtro.event, cb });
        return canal;
      },
      subscribe(cb) {
        canales.add(canal);
        setTimeout(() => cb?.("SUBSCRIBED"), 0);
        return canal;
      },
      send({ event, payload }) {
        for (const otro of canales) {
          if (otro === canal || otro.nombre !== nombreCanal) continue;
          for (const d of otro.difusiones) if (d.event === event) d.cb({ event, payload });
        }
        return Promise.resolve("ok");
      },
      unsubscribe() {
        canales.delete(canal);
        return Promise.resolve("ok");
      },
    };
    return canal;
  };

  // ── Consultas ───────────────────────────────────────────────────────────────
  const resolverRelacion = (nombreTabla, fila, rel) => {
    const def = relaciones[nombreTabla]?.[rel.rel];
    if (!def) throw new ErrorDemo(`Relación no definida en la demo: ${nombreTabla}.${rel.rel}`, "DEMO1");
    const relacionadas = leer(def.tabla).filter((r) => r[def.remota] === fila[def.local]);
    const proyectadas = relacionadas.map((r) => proyectar(def.tabla, r, leerSeleccion(rel.cols)));
    return def.muchos ? proyectadas : (proyectadas[0] ?? null);
  };

  const leer = (nombreTabla) => {
    const regla = lectura[nombreTabla];
    const filas = tabla(nombreTabla);
    return regla ? filas.filter((f) => regla(f, ctx)) : filas;
  };

  const proyectar = (nombreTabla, fila, items) => {
    const salida = {};
    for (const it of items) {
      if (it.todo) Object.assign(salida, copia(fila));
      else if (it.col) salida[it.col] = copia(fila[it.col]);
      else if (it.rel) salida[it.rel] = resolverRelacion(nombreTabla, fila, it);
    }
    return salida;
  };

  class Consulta {
    constructor(nombreTabla) {
      this.tabla = nombreTabla;
      this.accion = "select";
      this.items = leerSeleccion("*");
      this.opciones = {};
      this.filtros = [];
      this.ordenes = [];
      this.tope = null;
      this.unico = null;
      this.retorna = false;
    }

    select(cols = "*", opciones = {}) {
      if (this.accion !== "select") this.retorna = true;
      this.items = leerSeleccion(cols);
      this.opciones = opciones;
      return this;
    }
    insert(filas) {
      this.accion = "insert";
      this.datos = Array.isArray(filas) ? filas : [filas];
      return this;
    }
    update(parche) {
      this.accion = "update";
      this.parche = parche;
      return this;
    }
    upsert(filas, opciones = {}) {
      this.accion = "upsert";
      this.datos = Array.isArray(filas) ? filas : [filas];
      this.conflicto = opciones.onConflict ?? "id";
      return this;
    }
    delete() {
      this.accion = "delete";
      return this;
    }
    order(col, { ascending = true } = {}) {
      this.ordenes.push({ col, ascending });
      return this;
    }
    limit(n) {
      this.tope = n;
      return this;
    }
    single() {
      this.unico = "single";
      return this;
    }
    maybeSingle() {
      this.unico = "maybe";
      return this;
    }
    then(ok, fallo) {
      return listo
        .then(() => this.ejecutar())
        .then(ok, fallo);
    }
  }
  for (const op of ["eq", "neq", "in", "gt", "gte", "lt", "lte", "is", "ilike", "like"]) {
    Consulta.prototype[op] = function (col, valor) {
      this.filtros.push({ col, op, valor });
      return this;
    };
  }

  // Valor de una columna, incluidas las de relaciones ("perfiles.rol").
  const valorDe = (vista, col) => col.split(".").reduce((v, parte) => (v == null ? v : v[parte]), vista);

  Consulta.prototype.filasCoincidentes = function () {
    const relaciones_ = this.items.filter((i) => i.rel);
    const salida = [];
    for (const fila of leer(this.tabla)) {
      // Las relaciones se calculan primero para poder filtrar y ordenar por ellas.
      const vista = { ...fila };
      let descartar = false;
      for (const rel of relaciones_) {
        const v = resolverRelacion(this.tabla, fila, rel);
        vista[rel.rel] = v;
        if (rel.inner && (v === null || (Array.isArray(v) && v.length === 0))) descartar = true;
      }
      if (descartar) continue;
      if (this.filtros.every((f) => cumple(valorDe(vista, f.col), f.op, f.valor))) salida.push({ fila, vista });
    }
    return salida;
  };

  Consulta.prototype.responder = function (filas) {
    let resultado = filas;
    if (this.ordenes.length) {
      resultado = [...resultado].sort((a, b) => {
        for (const o of this.ordenes) {
          const c = comparar(valorDe(a.vista, o.col), valorDe(b.vista, o.col));
          if (c !== 0) return o.ascending ? c : -c;
        }
        return 0;
      });
    }
    const total = resultado.length;
    if (this.tope !== null) resultado = resultado.slice(0, this.tope);
    if (this.opciones.head) return { data: null, error: null, count: total, status: 200 };
    const datos = resultado.map((r) => proyectar(this.tabla, r.fila, this.items));
    const conConteo = this.opciones.count ? { count: total } : { count: null };
    if (this.unico) {
      if (datos.length === 1) return { data: datos[0], error: null, ...conConteo, status: 200 };
      if (datos.length === 0 && this.unico === "maybe") return { data: null, error: null, ...conConteo, status: 200 };
      return {
        data: null,
        error: { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" },
        ...conConteo,
        status: 406,
      };
    }
    return { data: datos, error: null, ...conConteo, status: 200 };
  };

  const completarFila = (nombreTabla, fila) => {
    const nueva = { ...copia(fila) };
    const colAuto = autoincremento[nombreTabla];
    if (colAuto && nueva[colAuto] == null) {
      nueva[colAuto] = tabla(nombreTabla).reduce((m, f) => Math.max(m, Number(f[colAuto]) || 0), 0) + 1;
    }
    return alInsertar[nombreTabla] ? alInsertar[nombreTabla](nueva, ctx) : nueva;
  };

  Consulta.prototype.ejecutar = function () {
    try {
      if (this.accion === "select") return this.responder(this.filasCoincidentes());

      if (this.accion === "insert" || this.accion === "upsert") {
        const insertadas = [];
        for (const dato of this.datos) {
          if (this.accion === "upsert") {
            const existente = tabla(this.tabla).find((f) => f[this.conflicto] === dato[this.conflicto]);
            if (existente) {
              const viejo = copia(existente);
              Object.assign(existente, copia(dato));
              emitirCambio(this.tabla, "UPDATE", existente, viejo);
              insertadas.push(existente);
              continue;
            }
          }
          const fila = completarFila(this.tabla, dato);
          tabla(this.tabla).push(fila);
          emitirCambio(this.tabla, "INSERT", fila);
          insertadas.push(fila);
        }
        guardar();
        if (!this.retorna) return { data: null, error: null, count: null, status: 201 };
        return this.responder(insertadas.map((fila) => ({ fila, vista: fila })));
      }

      if (this.accion === "update") {
        const afectadas = this.filasCoincidentes().map((r) => r.fila);
        for (const fila of afectadas) {
          const viejo = copia(fila);
          Object.assign(fila, copia(this.parche));
          emitirCambio(this.tabla, "UPDATE", fila, viejo);
        }
        guardar();
        if (!this.retorna) return { data: null, error: null, count: null, status: 204 };
        return this.responder(afectadas.map((fila) => ({ fila, vista: fila })));
      }

      if (this.accion === "delete") {
        const quitar = new Set(this.filasCoincidentes().map((r) => r.fila));
        estado.tablas[this.tabla] = tabla(this.tabla).filter((f) => {
          if (!quitar.has(f)) return true;
          emitirCambio(this.tabla, "DELETE", null, f);
          return false;
        });
        guardar();
        return { data: null, error: null, count: null, status: 204 };
      }
    } catch (e) {
      return { data: null, error: { message: e.message, code: e.code ?? "DEMO9" }, count: null, status: 400 };
    }
    return { data: null, error: { message: "Operación no soportada en la demo" }, count: null, status: 400 };
  };

  // ── Sesión ──────────────────────────────────────────────────────────────────
  const oyentes = new Set();
  const sesionDe = (u) =>
    u ? { access_token: "demo", refresh_token: "demo", token_type: "bearer", expires_in: 3600, user: publico(u) } : null;
  const avisarSesion = (evento) => {
    const sesion = sesionDe(usuarioActual());
    for (const cb of oyentes) cb(evento, sesion);
  };

  const auth = {
    async getSession() {
      await listo;
      return { data: { session: sesionDe(usuarioActual()) }, error: null };
    },
    async getUser() {
      const u = usuarioActual();
      return u ? { data: { user: publico(u) }, error: null } : { data: { user: null }, error: { message: "Auth session missing!" } };
    },
    onAuthStateChange(cb) {
      oyentes.add(cb);
      setTimeout(() => cb("INITIAL_SESSION", sesionDe(usuarioActual())), 0);
      return { data: { subscription: { unsubscribe: () => oyentes.delete(cb) } } };
    },
    async signInWithPassword({ email, password }) {
      const u = estado.usuarios.find((x) => x.email.toLowerCase() === String(email).trim().toLowerCase());
      if (!u || u.password !== password) {
        return { data: { user: null, session: null }, error: { message: "Invalid login credentials", status: 400 } };
      }
      estado.sesionId = u.id;
      guardar();
      avisarSesion("SIGNED_IN");
      return { data: { user: publico(u), session: sesionDe(u) }, error: null };
    },
    async signUp({ email, password, options = {} }) {
      const correo = String(email).trim().toLowerCase();
      if (estado.usuarios.some((x) => x.email.toLowerCase() === correo)) {
        return { data: { user: null, session: null }, error: { message: "User already registered", status: 422 } };
      }
      const u = { id: uuid(), email: correo, password, user_metadata: copia(options.data ?? {}), created_at: new Date().toISOString() };
      estado.usuarios.push(u);
      estado.sesionId = u.id;
      config.alRegistrarUsuario?.(u, ctx);
      guardar();
      avisarSesion("SIGNED_IN");
      return { data: { user: publico(u), session: sesionDe(u) }, error: null };
    },
    async signOut() {
      estado.sesionId = null;
      guardar();
      avisarSesion("SIGNED_OUT");
      return { error: null };
    },
    async resetPasswordForEmail() {
      // En la demo no se envía ningún correo.
      return { data: {}, error: null };
    },
    async updateUser({ data, password }) {
      const u = usuarioActual();
      if (!u) return { data: { user: null }, error: { message: "Auth session missing!" } };
      if (data) u.user_metadata = { ...u.user_metadata, ...copia(data) };
      if (password) u.password = password;
      guardar();
      avisarSesion("USER_UPDATED");
      return { data: { user: publico(u) }, error: null };
    },
    admin: {
      async getUserById(id) {
        const u = estado.usuarios.find((x) => x.id === id);
        return u ? { data: { user: publico(u) }, error: null } : { data: { user: null }, error: { message: "User not found" } };
      },
    },
  };

  // ── Almacenamiento de archivos ──────────────────────────────────────────────
  const almacenamiento = {
    from: (bucket) => ({
      async upload(ruta, archivo) {
        const url = await new Promise((resolve, reject) => {
          const lector = new FileReader();
          lector.onload = () => resolve(lector.result);
          lector.onerror = () => reject(lector.error);
          lector.readAsDataURL(archivo);
        });
        estado.archivos[`${bucket}/${ruta}`] = url;
        guardar();
        return { data: { path: ruta }, error: null };
      },
      getPublicUrl: (ruta) => ({ data: { publicUrl: estado.archivos[`${bucket}/${ruta}`] ?? "" } }),
      async remove(rutas) {
        for (const r of rutas) delete estado.archivos[`${bucket}/${r}`];
        guardar();
        return { data: rutas.map((name) => ({ name })), error: null };
      },
    }),
  };

  // ── Cliente ─────────────────────────────────────────────────────────────────
  const cliente = {
    from: (nombreTabla) => new Consulta(nombreTabla),
    async rpc(nombreFuncion, args = {}) {
      await listo;
      const f = funciones[nombreFuncion];
      if (!f) {
        return { data: null, error: { code: "PGRST202", message: `Función no disponible en la demo: ${nombreFuncion}` }, status: 404 };
      }
      try {
        const data = await f(args, ctx);
        guardar();
        return { data: data === undefined ? null : copia(data), error: null, status: 200 };
      } catch (e) {
        return { data: null, error: { message: e.message, code: e.code ?? "DEMO9" }, status: 400 };
      }
    },
    auth,
    storage: almacenamiento,
    channel: crearCanal,
    removeChannel(canal) {
      canales.delete(canal);
      return Promise.resolve("ok");
    },
    getChannels: () => [...canales],
  };

  // Vuelve a los datos iniciales: borra lo guardado y recarga la página.
  const restaurar = () => {
    try {
      localStorage.removeItem(clave);
    } catch {
      /* nada que borrar */
    }
    location.reload();
  };
  // Inicia sesión con una cuenta de prueba sin escribir la contraseña (lo usa el visor del portafolio).
  const entrar = (correo) => {
    const u = estado.usuarios.find((x) => x.email.toLowerCase() === String(correo).trim().toLowerCase());
    if (!u) return false;
    estado.sesionId = u.id;
    guardar();
    avisarSesion("SIGNED_IN");
    return true;
  };
  globalThis.__demo = { nombre, restaurar, entrar };

  return { cliente, ctx, restaurar };
}
