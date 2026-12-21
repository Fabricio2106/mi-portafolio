/* Formulario de contacto: envía el mensaje con EmailJS, sin servidor propio.
   Las tres claves son públicas por diseño de EmailJS; el servicio solo acepta
   peticiones de los dominios permitidos en su panel. */
(function () {
  // Los enlaces antiguos en inglés redirigen a las secciones nuevas.
  var viejos = { "#work": "#proyectos", "#about": "#sobre-mi", "#services": "#habilidades", "#contact": "#contacto", "#top": "#inicio" };
  if (viejos[location.hash]) location.replace(location.pathname + viejos[location.hash]);

  var SERVICIO = "service_b4mujto";
  var PLANTILLA = "template_wgiuy9m";
  var CLAVE_PUBLICA = "IKF1rD0iM-JB6L3d_";
  var ESPERA_MS = 30000;

  var form = document.getElementById("formulario-contacto");
  if (!form) return;

  var error = form.querySelector(".ct__err");
  var boton = form.querySelector(".cf__btn");
  var etiquetaBoton = boton.querySelector("span");
  var textoBoton = etiquetaBoton.textContent;

  function aviso(texto) {
    var t = document.querySelector(".k-toast");
    if (!t) return;
    t.textContent = texto;
    t.dataset.on = "1";
    clearTimeout(aviso.id);
    aviso.id = setTimeout(function () {
      t.dataset.on = "0";
    }, 2800);
  }

  function marcar(campo, malo) {
    var caja = campo.closest("[data-field]");
    if (caja) caja.setAttribute("data-bad", malo ? "1" : "0");
  }

  function validar() {
    var primero = null;
    var nombre = form.elements.name;
    var correo = form.elements.email;
    var wsp = form.elements.whatsapp;
    var mensaje = form.elements.message;
    var necesidades = form.querySelectorAll('input[name="necesidad"]');

    var palabras = nombre.value.trim().split(/\s+/);
    var nombreBien =
      palabras.length >= 2 &&
      palabras.every(function (p) {
        return p.length >= 2;
      });
    var digitos = wsp.value.replace(/\D/g, "").length;

    var reglas = [
      [nombre, nombreBien, "Escribe tu nombre y apellido, solo con letras."],
      [correo, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.value.trim()), "Escribe un correo válido."],
      [wsp, wsp.value.trim() === "" || (digitos >= 7 && digitos <= 15), "El número debe tener entre 7 y 15 dígitos."],
      [mensaje, mensaje.value.trim().length > 9, "Cuéntame un poco más de tu idea (mínimo 10 caracteres)."],
    ];
    var aviso1 = "";
    reglas.forEach(function (r) {
      marcar(r[0], !r[1]);
      if (!r[1] && !primero) {
        primero = r[0];
        aviso1 = r[2];
      }
    });

    var eligio = Array.prototype.some.call(necesidades, function (n) {
      return n.checked;
    });
    marcar(necesidades[0], !eligio);
    if (!eligio && !primero) {
      primero = necesidades[0];
      aviso1 = "Elige qué necesitas.";
    }

    if (primero) {
      error.textContent = aviso1;
      if (primero.focus) primero.focus();
      return false;
    }
    error.textContent = "";
    return true;
  }

  // La confirmación ocupa el mismo alto que el formulario para que la página no salte.
  function poner(clave, texto) {
    var el = form.querySelector('[data-ok="' + clave + '"]');
    if (el) el.textContent = texto;
  }

  function mostrarEnviado() {
    var nombre = form.elements.name.value.trim().split(/\s+/)[0] || "";
    var wsp = form.elements.whatsapp.value.trim();
    poner("nombre", nombre);
    poner("necesidad", form.elements.necesidad.value);
    poner("correo", form.elements.email.value.trim());
    poner("whatsapp", wsp);
    var fila = form.querySelector('[data-ok-fila="whatsapp"]');
    if (fila) fila.hidden = !wsp;
    form.style.minHeight = form.offsetHeight + "px";
    form.dataset.sent = "1";
  }

  form.querySelector(".cf__again").addEventListener("click", function () {
    form.reset();
    form.removeAttribute("data-sent");
    form.style.minHeight = "";
    error.textContent = "";
    form.querySelectorAll("[data-field]").forEach(function (c) {
      c.setAttribute("data-bad", "0");
    });
    var cont = form.querySelector(".cf__count");
    if (cont) cont.textContent = "0 / 1500";
    form.elements.name.focus();
  });

  var contador = form.querySelector(".cf__count");
  form.addEventListener("input", function (e) {
    // Nombre: solo letras (con tildes y ñ), espacios, apóstrofo y guion; sin números.
    if (e.target === form.elements.name) {
      e.target.value = e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]/g, "");
    }
    // Número: sin letras; solo dígitos y los símbolos habituales de un teléfono.
    if (e.target === form.elements.whatsapp) {
      e.target.value = e.target.value.replace(/[^\d+\s()-]/g, "");
    }
    marcar(e.target, false);
    if (contador && e.target === form.elements.message) {
      contador.textContent = e.target.value.length + " / 1500";
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validar()) return;

    // Campo oculto que solo llenan los bots: se finge éxito y no se envía nada.
    if (form.elements.empresa.value) {
      mostrarEnviado();
      return;
    }

    var ultimo = Number(localStorage.getItem("cf_ultimo") || 0);
    if (Date.now() - ultimo < ESPERA_MS) {
      error.textContent = "Espera unos segundos antes de enviar otro mensaje.";
      return;
    }

    boton.disabled = true;
    etiquetaBoton.textContent = "Enviando…";
    error.textContent = "";

    fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: SERVICIO,
        template_id: PLANTILLA,
        user_id: CLAVE_PUBLICA,
        template_params: {
          name: form.elements.name.value.trim(),
          email: form.elements.email.value.trim(),
          whatsapp: form.elements.whatsapp.value.trim() || "No indicó",
          necesidad: form.elements.necesidad.value,
          message: form.elements.message.value.trim(),
        },
      }),
    })
      .then(function (r) {
        if (!r.ok) throw new Error("envio");
        localStorage.setItem("cf_ultimo", String(Date.now()));
        mostrarEnviado();
        aviso("Mensaje enviado, te respondo pronto");
      })
      .catch(function () {
        error.textContent =
          "No pude enviar el mensaje. Inténtalo de nuevo en unos minutos o escríbeme por LinkedIn.";
      })
      .then(function () {
        boton.disabled = false;
        etiquetaBoton.textContent = textoBoton;
      });
  });
})();
