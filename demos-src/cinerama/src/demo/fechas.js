// Fechas en hora de Lima, igual que la base de datos real del sistema.
const FECHA = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit" });
const HORA = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Lima", hour: "2-digit", minute: "2-digit", hour12: false });

export const fechaLima = (fecha = new Date()) => FECHA.format(fecha);
export const horaLima = (fecha = new Date()) => HORA.format(fecha);

export const sumarDias = (iso, dias) => {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
};
