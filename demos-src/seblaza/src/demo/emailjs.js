// Reemplaza a `@emailjs/browser` en la demo: no se envía ningún correo, solo se simula la respuesta.
const emailjs = {
  send: () => new Promise((resolver) => setTimeout(() => resolver({ status: 200, text: "OK" }), 600)),
};

export default emailjs;
