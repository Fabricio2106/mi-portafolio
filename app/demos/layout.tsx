import type { ReactNode } from "react";

// Mismas fuentes que la página principal y que /proyectos.
const FUENTES =
  "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,700,800&display=swap";
const FUENTE_MONO =
  "https://api.fontshare.com/v2/css?f[]=jet-brains-mono@400,500&display=swap";

// El visor ocupa toda la pantalla: sin pie de página, para dejar el máximo espacio a la demo.
export default function DemosLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex h-dvh flex-col bg-[#0b0b0a] text-[#ecebe6]"
      style={{ fontFamily: '"Cabinet Grotesk", var(--font-sans), sans-serif' }}
    >
      <link rel="stylesheet" href={FUENTES} precedence="default" />
      <link rel="stylesheet" href={FUENTE_MONO} precedence="default" />
      {children}
    </div>
  );
}
