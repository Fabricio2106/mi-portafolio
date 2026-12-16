"use client";

import { useEffect } from "react";

/**
 * Cursor personalizado: el mismo componente de Vuesax (`vs-cursor-label`) que usa la página principal.
 * Sigue al mouse, crece sobre lo que se puede pulsar y muestra el texto de `data-cursor-text`.
 * Solo en dispositivos con mouse; si el componente no carga (sin conexión), queda el cursor normal.
 */
export default function CursorVuesax() {
  useEffect(() => {
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

    let vivo = true;
    let el: HTMLElement | null = null;

    const componente = "https://vuesax.com/api/wc/vs-cursor-label";
    import(/* webpackIgnore: true */ componente)
      .then(() => {
        if (!vivo) return;
        el = document.createElement("vs-cursor-label");
        el.className = "det-cursor";
        el.setAttribute("page", "true");
        el.setAttribute("hide-native", "true");
        el.setAttribute("aria-hidden", "true");
        document.body.appendChild(el);
      })
      .catch(() => {});

    return () => {
      vivo = false;
      el?.remove();
    };
  }, []);

  return null;
}
