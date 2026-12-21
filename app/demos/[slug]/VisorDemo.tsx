"use client";

import {
  ArrowLeft,
  Briefcase,
  Check,
  Info,
  ShieldCheck,
  Ticket,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CuentaDemo } from "../../data/proyectos";

type Props = {
  slug: string;
  titulo: string;
  demo: string;
  cuentas: CuentaDemo[];
};

const ICONOS_ROL: Record<string, typeof UserRound> = {
  Cliente: UserRound,
  Administración: ShieldCheck,
  Boletería: Ticket,
  Trabajador: Briefcase,
};

export default function VisorDemo({ slug, titulo, demo, cuentas }: Props) {
  const [cargado, setCargado] = useState(false);
  const [tardando, setTardando] = useState(false);
  const [avisoVisible, setAvisoVisible] = useState(false);
  const [entroComo, setEntroComo] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState(false);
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
    setAnuncio(true);
  };

  // El letrero de "Entraste como..." se retira solo.
  useEffect(() => {
    if (!anuncio) return;
    const espera = setTimeout(() => setAnuncio(false), 3500);
    return () => clearTimeout(espera);
  }, [anuncio, entroComo]);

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

  return (
    <>
      <header className="relative z-20 border-b border-white/10">
        <nav
          aria-label="Visor de la demo"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-3 py-2 sm:px-4 sm:py-2.5"
        >
          <div className="flex min-w-0 flex-1 basis-0 items-center gap-3 lg:flex-none lg:basis-auto">
            <Link
              href={`/proyectos/${slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-sm transition-colors hover:border-acento hover:text-acento"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span className="hidden xl:inline">Volver al proyecto</span>
              <span className="xl:hidden">Volver</span>
            </Link>
            <p className="truncate text-sm font-semibold sm:text-base">
              <span className="hidden font-mono text-xs font-normal tracking-widest text-white/55 uppercase sm:inline">
                Demo ·{" "}
              </span>
              {titulo}
            </p>
          </div>

          {cuentas.length > 0 && (
            <div
              role="group"
              aria-label="Entrar con una cuenta de prueba"
              className="order-last flex w-full flex-wrap items-center justify-center gap-2 lg:order-none lg:w-auto"
            >
              <span className="basis-full text-center text-xs font-semibold sm:mr-1 sm:basis-auto sm:text-sm">
                {entroComo ? "Estás dentro como:" : "Elige con qué rol entrar:"}
              </span>
              {cuentas.map((c) => {
                const activo = entroComo === c.rol;
                const Icono = activo ? Check : (ICONOS_ROL[c.rol] ?? UserRound);
                return (
                  <button
                    key={c.correo}
                    type="button"
                    disabled={!cargado}
                    aria-pressed={activo}
                    onClick={() => entrarComo(c)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[13px] font-semibold transition-all sm:px-4 sm:py-1.5 sm:text-sm duration-300 hover:-translate-y-0.5 disabled:opacity-40 ${
                      activo
                        ? "border-acento bg-acento text-white shadow-[0_0_22px_rgb(239_68_68/0.55)]"
                        : "border-acento/50 bg-acento/10 hover:border-acento hover:bg-acento/25"
                    }`}
                  >
                    <Icono className="size-4" aria-hidden="true" />
                    {c.rol}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setAvisoVisible((v) => !v)}
            aria-expanded={avisoVisible}
            aria-label="Sobre esta demostración"
            className={`rounded-full border p-2 transition-colors hover:border-acento hover:text-acento ${
              avisoVisible ? "border-acento text-acento" : "border-white/15"
            }`}
          >
            <Info className="size-4" aria-hidden="true" />
          </button>
        </nav>

        {avisoVisible && (
          <div
            role="note"
            className="absolute top-full right-4 mt-2 flex w-[min(22rem,calc(100vw-2rem))] items-start gap-3 rounded-2xl border border-white/15 bg-[#161615] p-4 text-sm text-white/80 shadow-2xl"
          >
            <p className="flex-1">
              Es una demostración con datos ficticios: no se conecta a ningún servidor y no guarda
              nada. Puedes registrarte, comprar y probar todo; al recargar la página vuelve a
              empezar.
            </p>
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

      <main className="relative flex min-h-0 flex-1 bg-neutral-900">
        <div className="relative h-full w-full">
          <div
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center"
          >
            {anuncio && entroComo && (
              <p
                key={entroComo}
                className="det-entra inline-flex items-center gap-2 rounded-full bg-[#0b0b0a] px-5 py-3 text-sm font-semibold shadow-2xl ring-1 ring-acento"
              >
                <Check className="size-4 text-acento" aria-hidden="true" />
                Entraste como {entroComo}
              </p>
            )}
          </div>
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
