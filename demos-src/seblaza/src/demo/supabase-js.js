// Reemplaza a `@supabase/supabase-js` en la demo (ver vite.config.js). La aplicación sigue
// llamando a `createClient(...)` y recibe el cliente simulado.
import { crearSupabaseSimulado } from "../../../compartido/supabase-simulado.js";
import { configuracion } from "./configuracion.js";

// La demo no guarda nada. Además de lo que el simulador no persiste, la propia aplicación usa
// localStorage para el carrito, las reseñas y el perfil: se borra al cargar y al cerrar la página.
const limpiarAlmacenamiento = () => {
  try {
    Object.keys(localStorage)
      .filter((clave) => ["carrito", "resenas"].includes(clave) || clave.startsWith("seblaza_profile"))
      .forEach((clave) => localStorage.removeItem(clave));
  } catch {
    /* sin acceso al almacenamiento */
  }
};
limpiarAlmacenamiento();
addEventListener("pagehide", limpiarAlmacenamiento);

const { cliente } = crearSupabaseSimulado(configuracion);

export const createClient = () => cliente;
