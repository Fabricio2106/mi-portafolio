import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { proyectos } from "../data/proyectos";

export const metadata: Metadata = {
  title: "Proyectos | Fabricio Orihuela",
  description:
    "Proyectos de Fabricio Orihuela Figueroa, desarrollador full stack: sistemas web con React, Supabase y PostgreSQL, con su demo y su código.",
  alternates: { canonical: "/proyectos" },
};

export default function PaginaProyectos() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
      <p className="font-mono text-xs tracking-widest text-white/55 uppercase">
        <span className="text-acento">(01)</span> Proyectos
      </p>
      <h1 className="mt-4 text-5xl leading-none font-extrabold tracking-tight sm:text-7xl">
        Cinco proyectos,
        <br />
        <span className="text-white/55">hechos con React.</span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">
        Cada uno tiene su demo en línea y su código abierto. Entra a un proyecto
        para ver qué incluye y con qué está hecho.
      </p>

      <ul className="mt-14 grid gap-8 md:grid-cols-2">
        {proyectos.map((p, i) => (
          <li key={p.slug}>
            <Link
              href={`/proyectos/${p.slug}`}
              className="group block rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-acento/60"
            >
              <Image
                src={p.imagen.src}
                alt={p.imagen.alt}
                width={1280}
                height={720}
                sizes="(min-width: 768px) 560px, 100vw"
                className="aspect-[2/1] w-full rounded-xl border border-white/10 object-cover object-top"
              />
              <div className="flex items-baseline justify-between gap-4 px-2 pt-5">
                <h2 className="text-2xl font-bold tracking-tight">{p.titulo}</h2>
                <span className="font-mono text-xs text-white/55">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="px-2 pt-1 text-sm text-white/55">{p.tipo}</p>
              <p className="px-2 pt-3 text-sm leading-6 text-white/75">
                {p.descripcion}
              </p>
              <span className="mt-4 inline-block px-2 pb-2 text-sm font-medium text-acento">
                Ver el proyecto →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
