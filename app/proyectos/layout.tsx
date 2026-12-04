import Link from "next/link";
import type { ReactNode } from "react";

// Mismas fuentes que la página principal (Cabinet Grotesk y JetBrains Mono, de Fontshare).
const FUENTES =
  "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,700,800&display=swap";
const FUENTE_MONO =
  "https://api.fontshare.com/v2/css?f[]=jet-brains-mono@400,500&display=swap";

export default function ProyectosLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className="flex flex-1 flex-col bg-[#0b0b0a] text-[#ecebe6]"
      style={{ fontFamily: '"Cabinet Grotesk", var(--font-sans), sans-serif' }}
    >
      <link rel="stylesheet" href={FUENTES} precedence="default" />
      <link rel="stylesheet" href={FUENTE_MONO} precedence="default" />

      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20 focus:rounded-full focus:bg-acento focus:px-4 focus:py-2 focus:font-medium focus:text-background"
      >
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#0b0b0a]/85 backdrop-blur">
        <nav
          aria-label="Principal"
          className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"
        >
          <Link href="/" className="text-lg font-extrabold tracking-tight">
            Fabricio Orihuela
          </Link>
          <ul className="flex items-center gap-6 text-sm">
            <li>
              <Link
                href="/proyectos"
                className="transition-colors hover:text-acento"
              >
                Proyectos
              </Link>
            </li>
            <li>
              <a
                href="/#contact"
                className="rounded-full bg-[#ecebe6] px-4 py-2 font-medium text-[#0b0b0a] transition-opacity hover:opacity-90"
              >
                Hablemos
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main id="contenido" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-8 text-sm text-white/55 sm:flex-row">
          <span>© 2026 Fabricio Orihuela Figueroa</span>
          <Link href="/" className="transition-colors hover:text-acento">
            ← Volver al portafolio
          </Link>
        </div>
      </footer>
    </div>
  );
}
