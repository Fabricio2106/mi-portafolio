"use client";

import { useEffect, useRef } from "react";

// Manchas de color difuminadas que siguen al mouse por todo el fondo de la
// página, cada una con distinta suavidad para que se muevan escalonadas.
const MANCHAS = [
  { color: "239 68 68", tam: 440, suavidad: 0.08, opacidad: 0.15 },
  { color: "112 134 255", tam: 400, suavidad: 0.05, opacidad: 0.13 },
  { color: "168 85 247", tam: 360, suavidad: 0.03, opacidad: 0.11 },
];

export default function FondoMouse() {
  const contenedor = useRef<HTMLDivElement>(null);
  const manchas = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = contenedor.current;
    if (!el) return;
    if (
      window.matchMedia("(hover: none), (pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const objetivo = { x: 0, y: 0 };
    const pos = MANCHAS.map(() => ({ x: 0, y: 0 }));
    let visible = false;
    let frame = 0;

    const mover = (e: PointerEvent) => {
      const caja = el.getBoundingClientRect();
      objetivo.x = e.clientX - caja.left;
      objetivo.y = e.clientY - caja.top;
      if (!visible) {
        // La primera vez aparecen directamente bajo el cursor.
        pos.forEach((p) => {
          p.x = objetivo.x;
          p.y = objetivo.y;
        });
        visible = true;
        el.style.opacity = "1";
      }
    };
    const salir = () => {
      visible = false;
      el.style.opacity = "0";
    };

    const animar = () => {
      MANCHAS.forEach((m, i) => {
        const p = pos[i];
        p.x += (objetivo.x - p.x) * m.suavidad;
        p.y += (objetivo.y - p.y) * m.suavidad;
        const nodo = manchas.current[i];
        if (nodo) {
          nodo.style.transform = `translate3d(${p.x - m.tam / 2}px, ${p.y - m.tam / 2}px, 0)`;
        }
      });
      frame = requestAnimationFrame(animar);
    };

    window.addEventListener("pointermove", mover, { passive: true });
    document.documentElement.addEventListener("pointerleave", salir);
    frame = requestAnimationFrame(animar);
    return () => {
      window.removeEventListener("pointermove", mover);
      document.documentElement.removeEventListener("pointerleave", salir);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={contenedor}
      aria-hidden="true"
      className="det-fondo-mouse pointer-events-none absolute inset-0 overflow-hidden"
    >
      {MANCHAS.map((m, i) => (
        <div
          key={m.color}
          ref={(n) => {
            manchas.current[i] = n;
          }}
          className="absolute top-0 left-0 rounded-full"
          style={{
            width: m.tam,
            height: m.tam,
            background: `rgb(${m.color} / ${m.opacidad})`,
            filter: "blur(90px)",
            willChange: "transform",
          }}
        />
      ))}
    </div>
  );
}
