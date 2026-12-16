import { Code2 } from "lucide-react";
import type { ComponentType, CSSProperties } from "react";
import { FiMail } from "react-icons/fi";
import { Spot } from "./Efectos";
import {
  SiBootstrap,
  SiMui,
  SiNestjs,
  SiPostgresql,
  SiReact,
  SiSpringboot,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVite,
} from "react-icons/si";

type Icono = ComponentType<{ className?: string; style?: CSSProperties }>;

// Color de cada marca, aclarado donde hace falta para que se lea sobre fondo oscuro.
const MARCAS: Record<string, { Icono: Icono; color: string; rol: string }> = {
  React: { Icono: SiReact, color: "#61DAFB", rol: "Interfaz" },
  Vite: { Icono: SiVite, color: "#A78BFA", rol: "Herramienta de desarrollo" },
  "Tailwind CSS": { Icono: SiTailwindcss, color: "#38BDF8", rol: "Estilos" },
  Supabase: { Icono: SiSupabase, color: "#3ECF8E", rol: "Backend" },
  PostgreSQL: { Icono: SiPostgresql, color: "#5B8DEF", rol: "Base de datos" },
  Bootstrap: { Icono: SiBootstrap, color: "#9B6FDB", rol: "Estilos" },
  EmailJS: { Icono: FiMail, color: "#F97316", rol: "Envío de correos" },
  TypeScript: { Icono: SiTypescript, color: "#3B82D6", rol: "Lenguaje" },
  "Material UI": { Icono: SiMui, color: "#3B9BFF", rol: "Componentes" },
  NestJS: { Icono: SiNestjs, color: "#E0234E", rol: "Backend" },
  "Spring Boot": { Icono: SiSpringboot, color: "#6DB33F", rol: "Backend" },
};

export default function Tecnologia({ nombre }: { nombre: string }) {
  const marca = MARCAS[nombre];
  const Icono = marca?.Icono ?? Code2;
  const color = marca?.color ?? "#ffffff";
  return (
    <li style={{ "--c": color } as CSSProperties}>
      <Spot className="det-tec h-full rounded-2xl border border-white/10 bg-white/[0.03] p-5">
        <div className="relative flex items-center gap-4">
          <span className="det-tec-ico grid size-14 shrink-0 place-items-center rounded-xl">
            <Icono className="size-7" style={{ color }} />
          </span>
          <span className="min-w-0">
            <span className="block font-mono text-[16px] font-semibold">
              {nombre}
            </span>
            {marca && (
              <span className="mt-0.5 block font-mono text-[12px] uppercase tracking-[0.15em] text-white/50">
                {marca.rol}
              </span>
            )}
          </span>
        </div>
      </Spot>
    </li>
  );
}
