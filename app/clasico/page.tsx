import type { Metadata } from "next";
import About from "../components/About";
import Certificates from "../components/Certificates";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import Navbar from "../components/Navbar";
import Projects from "../components/Projects";
import Skills from "../components/Skills";

// La página principal ahora es la versión Vuesax (public/webs/constant). Esta es la
// versión anterior del portafolio: se mantiene accesible, pero sin indexar en Google
// para no duplicar contenido.
export const metadata: Metadata = {
  title: "Fabricio Orihuela | Versión clásica",
  robots: { index: false, follow: true },
};

export default function Home() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded-full focus:bg-acento focus:px-4 focus:py-2 focus:font-medium focus:text-background"
      >
        Saltar al contenido
      </a>
      <Navbar />
      <main id="contenido" className="flex-1">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Certificates />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
