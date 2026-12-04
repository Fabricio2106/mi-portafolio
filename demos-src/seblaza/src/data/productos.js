// Avatares generados (iniciales sobre un color): la demo no usa fotos de personas reales.
const avatar = (iniciales, matiz) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="hsl(${matiz} 45% 40%)"/><text x="60" y="76" font-family="Arial,sans-serif" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">${iniciales}</text></svg>`)}`;
const comentario1 = avatar("JJ", 210);
const comentario2 = avatar("RF", 20);
const comentario3 = avatar("CW", 150);

//  Comentarios 
export const comentarios = [
  {
    id: 201,
    nombre: "Jacob Jones",
    cargo: "Photographer",
    estrellas: 5,
    imagen: comentario1, // coloca aquí tu ruta real
    comentario:
      "¡Excelente experiencia de compra! Encontré el ventilador industrial que necesitaba para mi oficina de manera rápida y sencilla. La página web es muy fácil de navegar, y los detalles de cada producto me ayudaron a tomar una decisión informada.",
    colorCita: "#555",
  },
  {
    id: 202,
    nombre: "Robert Fox",
    cargo: "Manager",
    estrellas: 5,
    imagen: comentario2,
    comentario:
      "Gran variedad de productos de ventilación, y todo a precios accesibles. Compré un aire acondicionado para mi casa, y el proceso fue súper rápido. Me encantó que pudieran recomendarme el producto adecuado según el tamaño de mi habitación.",
    colorCita: "#E63946",
  },
  {
    id: 203,
    nombre: "Wade Warren",
    cargo: "Arquitecto",
    estrellas: 5,
    imagen: comentario3,
    comentario:
      "Soy arquitecto y me encanta la calidad de los productos que ofrece esta tienda online. He comprado varios ventiladores industriales para un proyecto grande, y cada uno ha superado mis expectativas.",
    colorCita: "#555",
  },
];


