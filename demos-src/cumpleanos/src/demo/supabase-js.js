// Reemplaza a `@supabase/supabase-js` en la demo (ver vite.config.ts). La aplicación sigue
// llamando a `createClient(...)` y recibe el cliente simulado.
import { crearSupabaseSimulado } from "../../../compartido/supabase-simulado.js";
import { configuracion } from "./configuracion.js";

const { cliente } = crearSupabaseSimulado(configuracion);

export const createClient = () => cliente;
