"use client";

import { ArrowLeft, ExternalLink, Info, Monitor, RotateCcw, Smartphone, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CuentaDemo } from "../../data/proyectos";

type Props = {
  slug: string;
  titulo: string;
  demo: string;
  cuentas: CuentaDemo[];
};

type Dispositivo = "escritorio" | "celular";

const BOTONES: { id: Dispositivo; etiqueta: string; Icono: typeof Monitor }[] = [
  { id: "escritorio", etiqueta: "Computadora", Icono: Monitor },
  { id: "celular", etiqueta: "Celular", Icono: Smartphone },
];

export default function VisorDemo({ slug, titulo, demo, cuentas }: Props) {
  const [dispositivo, setDispositivo] = useState<Dispositivo>("escritorio");
  const [cargado, setCargado] = useState(false);
  const [tardando, setTardando] = useState(false);
  const [avisoVisible, setAvisoVisible] = useState(true);
  const [reiniciada, setReiniciada] = useState(false);
  const [entroComo, setEntroComo] = useState<string | null>(null);
  const marco = useRef<HTMLIFrameElement>(null);

  // Inicia sesión con una cuenta de prueba dentro de la demo (vive en este mismo sitio, así que se
  // puede hablar con ella) y la lleva a su pantalla sin recargarla, para no perder la sesión.
  const entrarComo = (cuenta: CuentaDemo) => {
    const ventana = marco.current?.contentWindow as
      | (Window & { __demo?: { entrar: (correo: string) => boolean } })
      | null
      | undefined;
    if (!ventana?.__demo?.entrar(cuenta.correo)) return;
    ventana.history.pushState({}, "", new URL(demo + cuenta.ruta, location.origin).pathname);
    ventana.dispatchEvent(new PopStateEvent("popstate"));
    setEntroComo(cuenta.rol);
  };

  // La demo no guarda nada: recargarla la deja como al principio.
  const reiniciar = () => {
    marco.current?.contentWindow?.location.reload();
    setEntroComo(null);
    setReiniciada(true);
    setTimeout(() => setReiniciada(false), 2500);
  };

  // La demo es local y carga muy rápido: puede terminar antes de que React hidrate la página y
  // entonces el evento onLoad ya pasó. Al montar se revisa si el marco ya cargó.
  useEffect(() => {
    const marcoActual = marco.current;
    const yaCargado =
      marcoActual?.contentDocument?.readyState === "complete" &&
      marcoActual.contentWindow?.location.href !== "about:blank";
    if (yaCargado) setCargado(true);
  }, []);

  // Si la demo tarda en responder, se ofrece abrirla en otra pestaña.
  useEffect(() => {
    if (cargado) return;
    const espera = setTimeout(() => setTardando(true), 10000);
    return () => clearTimeout(espera);
  }, [cargado]);

  const celular = dispositivo === "celular";

  return (
    <>
      <header className="border-b border-white/10">
        <nav
          aria-label="Visor de la demo"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
        >
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={`/proyectos/${slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-sm transition-colors hover:border-acento hover:text-acento"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Volver al proyecto</span>
              <span className="sm:hidden">Volver</span>
            </Link>
            <p className="truncate text-sm font-semibold sm:text-base">
              <span className="hidden font-mono text-xs font-normal tracking-widest text-white/55 uppercase sm:inline">
                Demo ·{" "}
              </span>
              {titulo}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label="Tamaño de pantalla"
              className="hidden rounded-full border border-white/15 p-1 sm:flex"
            >
              {BOTONES.map(({ id, etiqueta, Icono }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={dispositivo === id}
                  onClick={() => setDispositivo(id)}
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm transition-colors ${
                    dispositivo === id
                      ? "bg-[#ecebe6] text-[#0b0b0a]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Icono className="size-4" aria-hidden="true" />
                  {etiqueta}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={reiniciar}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-sm transition-colors hover:border-acento hover:text-acento"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Reiniciar demo</span>
              <span className="sm:hidden">Reiniciar</span>
            </button>
            <span role="status" className="sr-only">
              {reiniciada ? "Demo reiniciada" : ""}
            </span>

            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-acento px-4 py-1.5 text-sm font-medium text-[#0b0b0a] transition-opacity hover:opacity-90"
            >
              <span className="hidden sm:inline">Abrir en pestaña nueva</span>
              <span className="sm:hidden">Abrir</span>
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </div>
        </nav>

        {avisoVisible && (
          <div
            role="note"
            className="flex items-start gap-3 border-t border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white/80"
          >
            <Info className="mt-0.5 size-4 shrink-0 text-acento" aria-hidden="true" />
            <div className="flex-1">
              <p>
                Es una demostración con datos ficticios: no se conecta a ningún servidor y no
                guarda nada. Puedes registrarte, comprar y probar todo; al recargar la página vuelve
                a empezar.
                {reiniciada && (
                  <span className="ml-2 font-medium text-acento">Demo reiniciada.</span>
                )}
              </p>
              {cuentas.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-white/70">Entrar con una cuenta de prueba:</span>
                  {cuentas.map((c) => (
                    <button
                      key={c.correo}
                      type="button"
                      disabled={!cargado}
                      aria-pressed={entroComo === c.rol}
                      onClick={() => entrarComo(c)}
                      className={`rounded-full border px-3 py-1 text-sm transition-colors disabled:opacity-40 ${
                        entroComo === c.rol
                          ? "border-acento bg-acento text-[#0b0b0a]"
                          : "border-white/20 hover:border-acento hover:text-acento"
                      }`}
                    >
                      Entrar como {c.rol.toLowerCase()}
                    </button>
                  ))}
                  <span role="status" className="sr-only">
                    {entroComo ? `Sesión iniciada como ${entroComo.toLowerCase()}` : ""}
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAvisoVisible(false)}
              aria-label="Cerrar el aviso"
              className="rounded-full p-1 text-white/60 transition-colors hover:text-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      <main
        className={`relative flex min-h-0 flex-1 justify-center bg-neutral-900 ${
          celular ? "items-center overflow-auto p-6" : ""
        }`}
      >
        <div
          className={
            celular
              ? "relative h-full max-h-[844px] w-[390px] max-w-full overflow-hidden rounded-[2.5rem] border-[10px] border-neutral-800 bg-white shadow-2xl"
              : "relative h-full w-full"
          }
        >
          {!cargado && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0b0b0a] text-center">
              <span
                aria-hidden="true"
                className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-acento motion-reduce:animate-none"
              />
              <p role="status" className="text-sm text-white/70">
                Cargando la demo…
              </p>
              {tardando && (
                <p className="max-w-xs px-6 text-sm text-white/60">
                  Está tardando más de lo normal.{" "}
                  <a
                    href={demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-acento underline underline-offset-4"
                  >
                    Ábrela en una pestaña nueva
                  </a>
                  .
                </p>
              )}
            </div>
          )}
          <iframe
            ref={marco}
            src={demo}
            title={`Demo de ${titulo}`}
            onLoad={() => setCargado(true)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads"
            allow="fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="size-full border-0 bg-white"
          />
        </div>
      </main>
    </>
  );
}
