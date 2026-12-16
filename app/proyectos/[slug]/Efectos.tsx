"use client";

import Image from "next/image";
import { useRef, type PointerEvent, type ReactNode } from "react";

/** Tarjeta con una luz que sigue al cursor (la posición se pasa por variables CSS). */
export function Spot({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  function mover(e: PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
  return (
    <div onPointerMove={mover} className={`det-spot ${className}`}>
      {children}
    </div>
  );
}

/** Ventana de navegador con la captura: se inclina en 3D con el cursor y muestra un brillo que lo sigue. */
export function Ventana({
  src,
  alt,
  url,
}: {
  src: string;
  alt: string;
  url: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function mover(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 8).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
  }
  function salir() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <div className="relative">
      <div className="det-halo" aria-hidden="true" />
      <div
        ref={ref}
        onPointerMove={mover}
        onPointerLeave={salir}
        className="det-ventana group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f0f0e] shadow-[0_60px_100px_-50px_rgba(0,0,0,0.9)]"
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#1a1a18] px-4 py-3">
          <i className="size-2.5 rounded-full bg-[#ff5f57]" />
          <i className="size-2.5 rounded-full bg-[#febc2e]" />
          <i className="size-2.5 rounded-full bg-[#28c840]" />
          <span className="ml-3 min-w-0 flex-1 truncate rounded-full bg-[#0f0f0e] px-4 py-1 font-mono text-xs text-white/45">
            {url}
          </span>
        </div>
        <div className="relative overflow-hidden">
          <Image
            src={src}
            alt={alt}
            width={1280}
            height={720}
            priority
            sizes="(min-width: 1152px) 1104px, 100vw"
            className="w-full transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
          />
          <span className="det-glare" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
