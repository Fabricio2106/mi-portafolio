import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type CSSProperties, Suspense } from "react";
import { GithubIcon } from "../../components/Iconos";
import {
  obtenerProyecto,
  proyectos,
  proyectoAnterior,
  proyectoSiguiente,
} from "../../data/proyectos";
import FondoMouse from "./FondoMouse";
import CursorVuesax from "./CursorVuesax";
import { Spot, Ventana } from "./Efectos";
import IconoFuncion from "./IconoFuncion";
import NavProyectos from "./NavProyectos";
import Tecnologia from "./Tecnologia";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return proyectos.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const proyecto = obtenerProyecto(slug);
  if (!proyecto) return {};
  return {
    title: `${proyecto.titulo} | Fabricio Orihuela`,
    description: proyecto.introduccion,
    alternates: { canonical: `/proyectos/${proyecto.slug}` },
    openGraph: {
      type: "article",
      title: proyecto.titulo,
      description: proyecto.descripcion,
      images: [{ url: proyecto.imagen.src, alt: proyecto.imagen.alt }],
    },
  };
}

const ETIQUETA = "font-mono text-xs tracking-widest text-white/55 uppercase";

async function ContenidoProyecto({ params }: Props) {
  const { slug } = await params;
  const proyecto = obtenerProyecto(slug);
  if (!proyecto) notFound();

  const siguiente = proyectoSiguiente(proyecto.slug);
  const anterior = proyectoAnterior(proyecto.slug);
  const numero = String(proyectos.indexOf(proyecto) + 1).padStart(2, "0");
  const palabras = proyecto.titulo.split(" ");
  const url = proyecto.demo
    ? `fabricio-orihuela.vercel.app/demos/${proyecto.slug}`
    : `fabricio-orihuela.vercel.app/proyectos/${proyecto.slug}`;

  return (
    <article className="relative overflow-hidden">
      <CursorVuesax />
      <FondoMouse />
      {/* Fondo: puntos, manchas de luz que flotan */}
      <div
        aria-hidden="true"
        className="det-puntos absolute inset-x-0 top-0 h-[760px]"
      />
      <div aria-hidden="true" className="det-blob det-blob-a" />
      <div aria-hidden="true" className="det-blob det-blob-b" />

      <div className="relative mx-auto max-w-6xl px-6 py-12 sm:py-16">
        <Link
          href="/proyectos"
          data-cursor-text="Volver"
          className="group inline-flex items-center gap-2 font-mono text-xs tracking-widest text-white/55 uppercase transition-colors hover:text-acento"
        >
          <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Todos los proyectos
        </Link>

        <div
          className="det-entra mt-10 flex flex-wrap items-center gap-4"
          style={{ "--i": 0 } as CSSProperties}
        >
          <p className={ETIQUETA}>
            <span className="text-acento">({numero})</span> {proyecto.tipo}
          </p>
          {proyecto.demo && (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#22c55e]/15 px-3 py-1 font-mono text-xs text-[#4ade80]">
              <span className="det-vivo size-2 rounded-full bg-[#22c55e]" />
              Demo interactiva
            </span>
          )}
        </div>

        <h1 className="mt-5 max-w-4xl text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-7xl">
          {palabras.map((p, i) => (
            <span
              key={i}
              className={`det-palabra ${i === palabras.length - 1 ? "det-brillo-texto" : ""}`}
              style={{ "--i": i } as CSSProperties}
            >
              {p}
              {i < palabras.length - 1 ? " " : ""}
            </span>
          ))}
        </h1>

        <p
          className="det-entra mt-8 max-w-3xl text-xl leading-9 text-white/75"
          style={{ "--i": 4 } as CSSProperties}
        >
          {proyecto.introduccion}
        </p>

        <div
          className="det-entra mt-9 flex flex-wrap gap-4"
          style={{ "--i": 5 } as CSSProperties}
        >
          {proyecto.demo && (
            <Link
              href={`/demos/${proyecto.slug}`}
              data-cursor-text="Probar"
              className="det-boton group inline-flex items-center gap-2 rounded-full bg-acento px-7 py-3.5 font-semibold text-white"
            >
              Probar la demo
            </Link>
          )}
          <a
            href={proyecto.repo}
            data-cursor-text="Código"
            target="_blank"
            rel="noopener noreferrer"
            className="det-boton-borde inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 font-medium"
          >
            <GithubIcon className="size-4" />
            Ver código
          </a>
        </div>

        <div className="aparecer mt-14">
          <Ventana
            src={proyecto.imagen.src}
            alt={proyecto.imagen.alt}
            url={url}
          />
        </div>

        {/* Qué incluye */}
        <section aria-labelledby="incluye" className="mt-32">
          <div className="aparecer flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2
                id="incluye"
                className={`${ETIQUETA} flex items-center gap-3`}
              >
                <span className="h-px w-10 bg-acento" />
                Qué incluye
              </h2>
              <p className="mt-5 max-w-2xl text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-6xl">
                Lo que hace el sistema,{" "}
                <span className="det-brillo-texto">punto por punto.</span>
              </p>
            </div>
            <p className="font-mono text-sm text-white/60">
              <span className="text-5xl font-extrabold tracking-tight text-white">
                {proyecto.incluye.length}
              </span>{" "}
              funciones
            </p>
          </div>

          <ol className="mt-12 grid gap-5 sm:grid-cols-2">
            {proyecto.incluye.map((punto, i) => {
              // La primera tarjeta ocupa todo el ancho. Si después quedan tarjetas impares, la última también,
              // para que no sobre un hueco al lado.
              const total = proyecto.incluye.length;
              const ancha =
                i === 0 || (i === total - 1 && (total - 1) % 2 === 1);
              return (
                <li
                  key={punto}
                  className={`aparecer ${ancha ? "sm:col-span-2" : ""}`}
                >
                  <Spot
                    className={`det-func h-full rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] ${
                      ancha ? "p-8 sm:p-12" : "p-7 sm:p-8"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="det-func-ico grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-acento to-[#ff3d7f] text-white shadow-[0_14px_30px_-10px_rgba(239,68,68,0.7)]">
                        <IconoFuncion texto={punto} className="size-6" />
                      </span>
                      <span
                        aria-hidden="true"
                        className="det-func-num font-mono text-6xl leading-none font-medium sm:text-7xl"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p
                      className={`mt-8 leading-snug font-medium text-white ${
                        ancha ? "max-w-2xl text-2xl sm:text-3xl" : "text-xl"
                      }`}
                    >
                      {punto}
                    </p>
                  </Spot>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Hecho con */}
        <section aria-labelledby="hecho-con" className="mt-28">
          <h2 id="hecho-con" className={`${ETIQUETA} aparecer`}>
            Hecho con
          </h2>
          <ul className="aparecer mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {proyecto.tecnologias.map((t) => (
              <Tecnologia key={t} nombre={t} />
            ))}
          </ul>
        </section>

        {/* Probar la demo */}
        {proyecto.demo && (
          <section aria-labelledby="demo" className="aparecer mt-28">
            <Spot className="rounded-3xl border border-acento/30 bg-gradient-to-br from-acento/15 via-white/[0.03] to-transparent p-8 sm:p-12">
              <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
                <div>
                  <h2 id="demo" className={ETIQUETA}>
                    Pruébalo tú mismo
                  </h2>
                  <p className="mt-4 text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
                    Entra al sistema y recórrelo.
                  </p>
                  <p className="mt-5 max-w-xl text-lg leading-8 text-white/70">
                    Es una copia con datos ficticios: puedes comprar, editar o
                    registrarte, no se guarda nada y al recargar vuelve al
                    inicio.
                  </p>
                </div>
                {proyecto.cuentasDemo && (
                  <div>
                    <p className={ETIQUETA}>
                      Perfiles con los que puedes entrar
                    </p>
                    <ul className="mt-4 flex flex-col gap-3">
                      {proyecto.cuentasDemo.map((c) => (
                        <li
                          key={c.rol}
                          className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/30 px-5 py-4 text-lg font-medium"
                        >
                          <span className="size-2 rounded-full bg-acento" />
                          {c.rol}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Spot>
          </section>
        )}

        {/* Anterior y siguiente */}
        <NavProyectos anterior={anterior} siguiente={siguiente} />
      </div>
    </article>
  );
}

// La dirección (el nombre del proyecto) se lee dentro de un Suspense para que la estructura de la página
// se pueda mostrar al instante mientras se resuelve.
export default function DetalleProyecto({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
      <ContenidoProyecto params={params} />
    </Suspense>
  );
}
