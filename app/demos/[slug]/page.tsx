import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { obtenerProyecto, proyectos } from "../../data/proyectos";
import VisorDemo from "./VisorDemo";

type Props = { params: Promise<{ slug: string }> };

// Solo los proyectos que tienen demo tienen visor.
export function generateStaticParams() {
  return proyectos.filter((p) => p.demo).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const proyecto = obtenerProyecto(slug);
  if (!proyecto?.demo) return {};
  return {
    title: `Demo de ${proyecto.titulo} | Fabricio Orihuela`,
    description: `Prueba ${proyecto.titulo} en línea, sin salir del portafolio.`,
    // La página solo envuelve la demo: no tiene contenido propio para los buscadores.
    robots: { index: false, follow: true },
  };
}

export default async function PaginaDemo({ params }: Props) {
  const { slug } = await params;
  const proyecto = obtenerProyecto(slug);
  if (!proyecto?.demo) notFound();

  return (
    <VisorDemo
      slug={proyecto.slug}
      titulo={proyecto.titulo}
      demo={proyecto.demo}
      cuentas={proyecto.cuentasDemo ?? []}
    />
  );
}
