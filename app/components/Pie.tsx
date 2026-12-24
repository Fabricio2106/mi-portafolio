"use client";

import { useEffect, useRef, useState } from "react";
import "./pie.css";

// Mismo pie de página que la página principal: mismas columnas, enlaces y nombre gigante.
// Lo usan /proyectos, el detalle de cada proyecto y la versión clásica.
const NOMBRE = "Fabricio";

// Mismas fuentes que la página principal (Cabinet Grotesk y JetBrains Mono, de Fontshare).
const FUENTES =
  "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,700,800&display=swap";
const FUENTE_MONO =
  "https://api.fontshare.com/v2/css?f[]=jet-brains-mono@400,500&display=swap";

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
      <link rel="stylesheet" href={FUENTES} precedence="default" />
      <link rel="stylesheet" href={FUENTE_MONO} precedence="default" />
      <footer className="ft">
        <div className="k-wrap ft__cols k__mono">
          <nav aria-label="Pie de página">
            <span className="ft__h">Navegar</span>
            <a href="/#proyectos">Proyectos</a>
            <a href="/#sobre-mi">Sobre mí</a>
            <a href="/#habilidades">Habilidades</a>
            <a href="/#contacto">Contacto</a>
          </nav>
          <nav aria-label="Contacto">
            <span className="ft__h">Contacto</span>
            <a href="/#contacto">Formulario</a>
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
            <a
              href="https://www.instagram.com/fabricio_ori21/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
          </nav>
          <div className="ft__loc">
            <span className="ft__h">Ubicación</span>
            <p>
              <span>Perú</span>
              <Reloj />
            </p>
          </div>
        </div>
        <div className="ft__markwrap">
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
          <a className="ft__top" href="#contenido" data-cursor-text="Subir">
            Volver arriba
          </a>
        </div>
        <div className="k-wrap ft__base k__mono">
          <span>© 2026 Fabricio Orihuela Figueroa</span>
        </div>
      </footer>
    </div>
  );
}
