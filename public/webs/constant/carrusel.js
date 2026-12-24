/* Carrusel de proyectos de la portada: se desliza con el dedo o el mouse, con flechas
   y solo, cada 5 segundos. Se pausa al arrastrar y cuando no está a la vista; pasar el cursor encima no lo detiene. */
(function () {
  var raiz = document.querySelector("[data-carrusel]");
  if (!raiz) return;

  var escenario = raiz.querySelector("[data-car-stage]");
  var diapositivas = Array.prototype.slice.call(escenario.children);
  var total = diapositivas.length;
  if (!total) return;

  var cabecera = raiz.querySelector(".car__cap");
  var elNumero = raiz.querySelector("[data-car-n]");
  var elNombre = raiz.querySelector("[data-car-name]");
  var elTipo = raiz.querySelector("[data-car-kind]");
  var barra = raiz.querySelector("[data-car-bar]");
  var datos = diapositivas.map(function (a) {
    var partes = (a.getAttribute("aria-label") || "").split(" — ");
    return { nombre: partes[0], tipo: partes[1] || "" };
  });

  var DURACION = 5000;
  var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var activa = 0;
  var temporizador = 0;
  var enfocado = false;
  var visible = true;
  var arrastrando = false;
  var movio = false;
  var inicioX = 0;
  var desplazamiento = 0;
  var ultimoX = 0;
  var ultimoT = 0;
  var velocidad = 0;

  function posicionar() {
    diapositivas.forEach(function (d, i) {
      var delta = (((i - activa) % total) + total) % total;
      if (delta > total / 2) delta -= total;
      var visibleAhora = Math.abs(delta) <= 1;
      var extra = arrastrando ? desplazamiento : 0;
      d.style.transform =
        "translate3d(calc(" + delta * 100 + "% + " + (delta * 16 + extra) + "px),0,0)";
      d.style.opacity = visibleAhora ? "1" : "0";
      d.tabIndex = delta === 0 ? 0 : -1;
      d.setAttribute("aria-hidden", delta === 0 ? "false" : "true");
    });
  }

  function cambiarTexto(el, valor) {
    if (!el || el.textContent === valor) return;
    if (reducir || !el.animate) {
      el.textContent = valor;
      return;
    }
    el.animate(
      [
        { transform: "translateY(0)", opacity: 1 },
        { transform: "translateY(-50%)", opacity: 0 },
      ],
      { duration: 160, easing: "ease-in" }
    ).onfinish = function () {
      el.textContent = valor;
      el.animate(
        [
          { transform: "translateY(50%)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 380, easing: "cubic-bezier(.16,1,.3,1)" }
      );
    };
  }

  function actualizarTextos() {
    cambiarTexto(elNumero, String(activa + 1).padStart(2, "0"));
    cambiarTexto(elNombre, datos[activa].nombre);
    cambiarTexto(elTipo, datos[activa].tipo);
  }

  function reiniciarBarra() {
    if (!barra) return;
    barra.style.animation = "none";
    void barra.offsetWidth;
    barra.style.animation = "";
  }

  function programar() {
    clearTimeout(temporizador);
    var pausar = enfocado || arrastrando || !visible || document.hidden || reducir;
    raiz.dataset.paused = pausar ? "1" : "0";
    if (cabecera) cabecera.setAttribute("aria-live", pausar ? "polite" : "off");
    reiniciarBarra();
    if (!pausar) temporizador = window.setTimeout(function () { ir(activa + 1); }, DURACION);
  }

  function ir(indice) {
    activa = ((indice % total) + total) % total;
    posicionar();
    actualizarTextos();
    programar();
  }

  /* Flechas */
  var anterior = raiz.querySelector("[data-car-prev]");
  var siguiente = raiz.querySelector("[data-car-next]");
  if (anterior) anterior.addEventListener("click", function () { ir(activa - 1); });
  if (siguiente) siguiente.addEventListener("click", function () { ir(activa + 1); });

  /* Teclado */
  raiz.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); ir(activa - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); ir(activa + 1); }
  });

  /* Arrastre con mouse o dedo */
  escenario.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    arrastrando = true;
    movio = false;
    inicioX = ultimoX = e.clientX;
    ultimoT = e.timeStamp;
    desplazamiento = 0;
    velocidad = 0;
    try { escenario.setPointerCapture(e.pointerId); } catch (_) {}
  });
  escenario.addEventListener("pointermove", function (e) {
    if (!arrastrando) return;
    desplazamiento = e.clientX - inicioX;
    if (Math.abs(desplazamiento) > 6) {
      movio = true;
      escenario.classList.add("is-drag");
    }
    var dt = Math.max(1, e.timeStamp - ultimoT);
    velocidad = 0.6 * velocidad + 0.4 * ((e.clientX - ultimoX) / dt);
    ultimoX = e.clientX;
    ultimoT = e.timeStamp;
    if (movio) posicionar();
  });
  function soltar() {
    if (!arrastrando) return;
    var ancho = escenario.clientWidth || 1;
    var dx = desplazamiento;
    arrastrando = false;
    escenario.classList.remove("is-drag");
    if (movio && (Math.abs(dx) > ancho * 0.18 || Math.abs(velocidad) > 0.5)) {
      ir(activa + (dx < 0 || velocidad < -0.5 ? 1 : -1));
    } else {
      posicionar();
      programar();
    }
  }
  escenario.addEventListener("pointerup", soltar);
  escenario.addEventListener("pointercancel", soltar);
  /* Si se arrastró, el soltar no debe abrir el enlace del proyecto. */
  escenario.addEventListener("click", function (e) {
    if (movio) { e.preventDefault(); movio = false; }
  }, true);
  escenario.addEventListener("dragstart", function (e) { e.preventDefault(); });

  /* Pausas */
  /* Solo pausa el foco de teclado; tocar una flecha con el mouse no detiene el carrusel. */
  raiz.addEventListener("focusin", function (e) {
    enfocado = !!(e.target.matches && e.target.matches(":focus-visible"));
    programar();
  });
  raiz.addEventListener("focusout", function () { enfocado = false; programar(); });
  document.addEventListener("visibilitychange", programar);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entradas) {
      visible = entradas[0].isIntersecting;
      programar();
    }, { threshold: 0.2 }).observe(raiz);
  }

  posicionar();
  programar();
})();
