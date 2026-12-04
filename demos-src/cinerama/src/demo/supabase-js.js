// Reemplaza a `@supabase/supabase-js` en la demo (ver vite.config.js). Los servicios de la
// aplicación no cambian: siguen llamando a `createClient(...)`, y reciben el cliente simulado.
import { crearSupabaseSimulado } from "../../../compartido/supabase-simulado.js";
import { configuracion } from "./configuracion.js";

const { cliente } = crearSupabaseSimulado(configuracion);

export const createClient = () => cliente;
