import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type Proyecto, proyectos } from "../../data/proyectos";
import { Spot } from "./Efectos";

function Tarjeta({
  proyecto,
  sentido,
}: {
  proyecto: Proyecto;
  sentido: "anterior" | "siguiente";
}) {
  const atras = sentido === "anterior";
  const numero = String(proyectos.indexOf(proyecto) + 1).padStart(2, "0");
  const Flecha = atras ? ArrowLeft : ArrowRight;
  return (
    <Link
      href={`/proyectos/${proyecto.slug}`}
      data-cursor-text={atras ? "Anterior" : "Siguiente"}
      className={`det-nav group block ${atras ? "det-nav-atras" : ""}`}
    >
      <Spot className="det-nav-caja h-full rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02]">
        <div
          className={`relative flex h-full items-stretch ${atras ? "flex-row" : "flex-row-reverse"}`}
        >
          <div className="relative w-2/5 shrink-0 overflow-hidden">
            <Image
              src={proyecto.imagen.src}
              alt=""
              width={480}
              height={400}
              sizes="240px"
              className="det-nav-img h-full min-h-44 w-full object-cover"
            />
            <span
              aria-hidden="true"
              className={`absolute inset-0 ${atras ? "bg-gradient-to-l" : "bg-gradient-to-r"} from-[#0b0b0a] via-[#0b0b0a]/20 to-transparent`}
            />
          </div>
          <div
            className={`flex min-w-0 flex-1 flex-col justify-between gap-6 p-6 sm:p-7 ${atras ? "items-end text-right" : "items-start text-left"}`}
          >
            <span className="font-mono text-xs tracking-widest text-white/55 uppercase">
              {atras ? "← Proyecto anterior" : "Proyecto siguiente →"}
            </span>
            <div>
              <span className="det-nav-num block font-mono text-sm text-acento">
                ({numero})
              </span>
              <span className="det-nav-titulo mt-1 block text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
                {proyecto.titulo}
              </span>
            </div>
            <span className="det-nav-flecha inline-grid size-12 place-items-center rounded-full border border-white/20">
              <Flecha className="size-5" />
            </span>
          </div>
        </div>
      </Spot>
    </Link>
  );
}

export default function NavProyectos({
  anterior,
  siguiente,
}: {
  anterior: Proyecto;
  siguiente: Proyecto;
}) {
  return (
    <nav
      aria-label="Otros proyectos"
      className="aparecer mt-28 grid gap-5 border-t border-white/10 pt-12 md:grid-cols-2"
    >
      <Tarjeta proyecto={anterior} sentido="anterior" />
      <Tarjeta proyecto={siguiente} sentido="siguiente" />
    </nav>
  );
}
