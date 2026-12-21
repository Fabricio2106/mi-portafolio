import { INSTAGRAM_URL } from "../data/contacto";
import { GithubIcon, InstagramIcon, LinkedinIcon, XIcon } from "./Iconos";
import Titulo from "./Titulo";

const contactos = [
  {
    texto: "LinkedIn",
    href: "https://www.linkedin.com/in/fabricio-figueroa-184985397",
    Icono: LinkedinIcon,
  },
  {
    texto: "GitHub",
    href: "https://github.com/Fabricio2106",
    Icono: GithubIcon,
  },
  {
    texto: "X",
    href: "https://x.com/FabriX2106",
    Icono: XIcon,
  },
  {
    texto: "Instagram",
    href: INSTAGRAM_URL,
    Icono: InstagramIcon,
  },
];

export default function Contact() {
  return (
    <section id="contacto" className="mx-auto max-w-5xl px-6 py-16">
      <Titulo>Contacto</Titulo>
      <ul className="aparecer mt-8 flex flex-col gap-3">
        {contactos.map(({ texto, href, Icono }) => (
          <li key={href} className="flex flex-wrap items-center gap-x-3">
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 text-acento underline-offset-4 hover:underline"
            >
              <Icono className="size-5" />
              {texto}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
