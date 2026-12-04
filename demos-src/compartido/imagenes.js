// Imágenes inventadas para las demos: carteles, banners y fotos de producto dibujados como SVG
// y entregados como "data URI". No hay archivos ni material de terceros: todo es generado.

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Parte un título en líneas de hasta `max` letras, sin cortar palabras.
const lineas = (titulo, max) => {
  const out = [];
  let actual = "";
  for (const palabra of String(titulo).split(" ")) {
    if (actual && (actual + " " + palabra).length > max) {
      out.push(actual);
      actual = palabra;
    } else actual = actual ? `${actual} ${palabra}` : palabra;
  }
  if (actual) out.push(actual);
  return out;
};

const aUri = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}`;

const degradado = (id, h, claro = 34, oscuro = 11) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
     <stop offset="0" stop-color="hsl(${h} 62% ${claro}%)"/>
     <stop offset="1" stop-color="hsl(${(h + 38) % 360} 66% ${oscuro}%)"/>
   </linearGradient>`;

/** Cartel vertical (2:3) de una película inventada. */
export const cartel = (titulo, genero, matiz) => {
  const ls = lineas(titulo.toUpperCase(), 11);
  const tamano = ls.length > 2 ? 54 : 64;
  const y0 = 430 - ((ls.length - 1) * (tamano + 6)) / 2;
  const texto = ls
    .map((l, i) => `<text x="200" y="${y0 + i * (tamano + 6)}" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-size="${tamano}" fill="#fff" letter-spacing="2">${esc(l)}</text>`)
    .join("");
  return aUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
      <defs>${degradado("g", matiz)}</defs>
      <rect width="400" height="600" fill="url(#g)"/>
      <circle cx="300" cy="150" r="130" fill="hsl(${matiz} 80% 62%)" opacity=".18"/>
      <circle cx="90" cy="230" r="80" fill="hsl(${(matiz + 60) % 360} 80% 60%)" opacity=".14"/>
      <path d="M0 520 Q100 470 200 520 T400 500 V600 H0Z" fill="#000" opacity=".28"/>
      <text x="200" y="64" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" letter-spacing="6" fill="#fff" opacity=".8">${esc(genero.toUpperCase())}</text>
      ${texto}
      <text x="200" y="566" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" letter-spacing="4" fill="#fff" opacity=".7">SOLO EN CINES</text>
    </svg>`);
};

/** Banner horizontal (16:9) para el carrusel de la portada. */
export const banner = (titulo, genero, matiz) => {
  const ls = lineas(titulo.toUpperCase(), 16);
  const tamano = ls.length > 1 ? 110 : 130;
  const y0 = 470 - ((ls.length - 1) * (tamano + 8)) / 2;
  const texto = ls
    .map((l, i) => `<text x="110" y="${y0 + i * (tamano + 8)}" font-family="Impact, 'Arial Black', sans-serif" font-size="${tamano}" fill="#fff" letter-spacing="3">${esc(l)}</text>`)
    .join("");
  return aUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
      <defs>${degradado("g", matiz, 36, 8)}</defs>
      <rect width="1600" height="900" fill="url(#g)"/>
      <circle cx="1230" cy="330" r="360" fill="hsl(${matiz} 85% 62%)" opacity=".16"/>
      <circle cx="1480" cy="700" r="220" fill="hsl(${(matiz + 60) % 360} 85% 60%)" opacity=".14"/>
      <circle cx="900" cy="120" r="120" fill="#fff" opacity=".05"/>
      <text x="110" y="${y0 - tamano - 28}" font-family="Arial, sans-serif" font-size="30" letter-spacing="10" fill="#fff" opacity=".8">${esc(genero.toUpperCase())}</text>
      ${texto}
      <text x="110" y="${y0 + (ls.length - 1) * (tamano + 8) + 70}" font-family="Arial, sans-serif" font-size="30" letter-spacing="8" fill="#fff" opacity=".7">SOLO EN CINES</text>
    </svg>`);
};

const aparatos = {
  // Ventilador de pie: aspas dentro de una rejilla.
  ventilador: (h) => `
    <circle cx="300" cy="190" r="118" fill="none" stroke="#fff" stroke-width="6" opacity=".85"/>
    <circle cx="300" cy="190" r="86" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/>
    ${[0, 72, 144, 216, 288].map((g) => `<ellipse cx="300" cy="128" rx="24" ry="52" fill="hsl(${h} 90% 82%)" transform="rotate(${g} 300 190)" opacity=".95"/>`).join("")}
    <circle cx="300" cy="190" r="18" fill="#fff"/>
    <rect x="292" y="308" width="16" height="70" fill="#fff" opacity=".85"/>
    <rect x="236" y="374" width="128" height="14" rx="7" fill="#fff"/>`,
  // Aire acondicionado de pared.
  aire: (h) => `
    <rect x="110" y="120" width="380" height="120" rx="22" fill="#fff"/>
    <rect x="130" y="196" width="340" height="14" rx="7" fill="hsl(${h} 40% 78%)"/>
    <circle cx="448" cy="152" r="7" fill="hsl(${h} 80% 55%)"/>
    ${[0, 1, 2].map((i) => `<path d="M${200 + i * 90} 262 q10 26 0 52 q-10 26 0 52" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`).join("")}`,
  // Extractor: caja con hélice y flechas de salida.
  extractor: (h) => `
    <rect x="180" y="100" width="240" height="240" rx="26" fill="#fff"/>
    <circle cx="300" cy="220" r="86" fill="hsl(${h} 45% 22%)"/>
    ${[0, 120, 240].map((g) => `<ellipse cx="300" cy="178" rx="20" ry="42" fill="hsl(${h} 90% 80%)" transform="rotate(${g} 300 220)"/>`).join("")}
    <circle cx="300" cy="220" r="12" fill="#fff"/>
    <path d="M440 220 h70 m-22 -22 l22 22 l-22 22" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
  // Purificador: torre con ranuras.
  purificador: (h) => `
    <rect x="224" y="70" width="152" height="300" rx="34" fill="#fff"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="248" y="${112 + i * 20}" width="104" height="8" rx="4" fill="hsl(${h} 45% 70%)"/>`).join("")}
    <circle cx="300" cy="294" r="26" fill="hsl(${h} 80% 52%)"/>
    <circle cx="300" cy="294" r="9" fill="#fff"/>`,
};

/** Foto de producto (4:3) con un aparato dibujado. `tipo`: ventilador | aire | extractor | purificador. */
export const foto = (nombre, tipo, matiz) =>
  aUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
      <defs>${degradado("g", matiz, 42, 20)}</defs>
      <rect width="600" height="450" fill="url(#g)"/>
      <ellipse cx="300" cy="404" rx="190" ry="20" fill="#000" opacity=".22"/>
      ${(aparatos[tipo] ?? aparatos.ventilador)(matiz)}
      <text x="300" y="436" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" letter-spacing="3" fill="#fff" opacity=".85">${esc(nombre.toUpperCase())}</text>
    </svg>`);
