import { ArrowUpRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GithubIcon } from "../../components/Iconos";
import {
  obtenerProyecto,
  proyectos,
  proyectoSiguiente,
} from "../../data/proyectos";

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

export default async function DetalleProyecto({ params }: Props) {
  const { slug } = await params;
  const proyecto = obtenerProyecto(slug);
  if (!proyecto) notFound();

  const siguiente = proyectoSiguiente(proyecto.slug);
  const numero = String(proyectos.indexOf(proyecto) + 1).padStart(2, "0");

  return (
    <article className="mx-auto max-w-6xl px-6 py-14 sm:py-20">
      <Link
        href="/proyectos"
        className="font-mono text-xs tracking-widest text-white/55 uppercase transition-colors hover:text-acento"
      >
        ← Todos los proyectos
      </Link>

      <p className="mt-10 font-mono text-xs tracking-widest text-white/55 uppercase">
        <span className="text-acento">({numero})</span> {proyecto.tipo}
      </p>
      <h1 className="mt-4 max-w-4xl text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-7xl">
        {proyecto.titulo}
      </h1>
      <p className="mt-8 max-w-3xl text-xl leading-9 text-white/80">
        {proyecto.introduccion}
      </p>

      <div className="mt-8 flex flex-wrap gap-4">
        {proyecto.demo && (
          <>
            <Link
              href={`/demos/${proyecto.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-acento px-6 py-3 font-medium text-[#0b0b0a] transition-opacity hover:opacity-90"
            >
              Probar la demo
              <ArrowUpRight className="size-4" />
            </Link>
            <a
              href={proyecto.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-medium transition-colors hover:border-acento hover:text-acento"
            >
              Abrir en pestaña nueva
              <ExternalLink className="size-4" />
            </a>
          </>
        )}
        <a
          href={proyecto.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 font-medium transition-colors hover:border-acento hover:text-acento"
        >
          <GithubIcon className="size-4" />
          Ver código
        </a>
      </div>

      <Image
        src={proyecto.imagen.src}
        alt={proyecto.imagen.alt}
        width={1280}
        height={720}
        priority
        sizes="(min-width: 1152px) 1104px, 100vw"
        className="mt-14 w-full rounded-2xl border border-white/10"
      />

      <div className="mt-16 grid gap-14 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="incluye">
          <h2
            id="incluye"
            className="font-mono text-xs tracking-widest text-white/55 uppercase"
          >
            Qué incluye
          </h2>
          <ol className="mt-6 divide-y divide-white/10 border-t border-white/10">
            {proyecto.incluye.map((punto, i) => (
              <li key={punto} className="flex gap-5 py-5 text-lg leading-8">
                <span className="pt-1 font-mono text-xs text-acento">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-white/85">{punto}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="hecho-con">
          <h2
            id="hecho-con"
            className="font-mono text-xs tracking-widest text-white/55 uppercase"
          >
            Hecho con
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {proyecto.tecnologias.map((t) => (
              <li
                key={t}
                className="rounded-full border border-white/15 px-4 py-2 font-mono text-sm"
              >
                {t}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Link
        href={`/proyectos/${siguiente.slug}`}
        className="group mt-24 block border-t border-white/10 pt-10"
      >
        <span className="font-mono text-xs tracking-widest text-white/55 uppercase">
          Siguiente proyecto
        </span>
        <span className="mt-3 block text-4xl font-extrabold tracking-tight transition-colors group-hover:text-acento sm:text-6xl">
          {siguiente.titulo} →
        </span>
      </Link>
    </article>
  );
}
