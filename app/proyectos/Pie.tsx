"use client";

import { useEffect, useRef, useState } from "react";
import "./pie.css";

// Mismo pie de página que la página principal: mismas columnas, enlaces y nombre gigante.
const NOMBRE = "Fabricio";
const WHATSAPP =
  "https://wa.me/51954063407?text=Hola%20Fabricio%2C%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20conversar%20sobre%20un%20proyecto.";

// Hora de Lima con segundos.
function Reloj() {
  const [hora, setHora] = useState("--:--:--");
  useEffect(() => {
    const formato = new Intl.DateTimeFormat("es-PE", {
      timeZone: "America/Lima",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const poner = () => setHora(formato.format(new Date()));
    poner();
    const id = setInterval(poner, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="k-clock">{hora}</span>;
}

export default function Pie() {
  const marca = useRef<HTMLParagraphElement>(null);
  const [dentro, setDentro] = useState(false);

  // Las letras del nombre suben una a una cuando el pie entra en pantalla.
  useEffect(() => {
    const el = marca.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDentro(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="pie-home">
      <footer className="ft">
        <div className="k-wrap ft__cols k__mono">
          <nav aria-label="Pie de página">
            <span className="ft__h">Navegar</span>
            <a href="/#work">Proyectos</a>
            <a href="/#about">Sobre mí</a>
            <a href="/#services">Habilidades</a>
            <a href="/#contact">Contacto</a>
          </nav>
          <nav aria-label="Contacto">
            <span className="ft__h">Contacto</span>
            <a href="mailto:fabricioorihuelafigueroa21@gmail.com">Correo</a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </nav>
          <nav aria-label="En otros sitios">
            <span className="ft__h">Redes</span>
            <a
              href="https://github.com/Fabricio2106"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/fabricio-figueroa-184985397"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              href="https://x.com/FabriX2106"
              target="_blank"
              rel="noopener noreferrer"
            >
              X
            </a>
          </nav>
          <div className="ft__loc">
            <span className="ft__h">Ubicación</span>
            <p>
              <span>Perú</span>
              <Reloj />
            </p>
            <a className="ft__top" href="#contenido" data-cursor-text="Subir">
              Volver arriba
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                style={{ width: 13, height: 13 }}
              >
                <path
                  d="M18.0702 9.57L12.0002 3.5L5.93018 9.57"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 20.4999V3.66992"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>
        <p
          ref={marca}
          className="ft__mark"
          role="img"
          aria-label="Fabricio Orihuela"
          {...(dentro ? { "data-in": "" } : {})}
        >
          {NOMBRE.split("").map((l, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span>{l}</span>
            </span>
          ))}
        </p>
        <div className="k-wrap ft__base k__mono">
          <span>© 2026 Fabricio Orihuela Figueroa</span>
        </div>
      </footer>
    </div>
  );
}
