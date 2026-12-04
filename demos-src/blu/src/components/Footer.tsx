import { Link } from 'react-router-dom'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import MailOutlinedIcon from '@mui/icons-material/MailOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import { BRAND } from '../data/brand.ts'
import { CLAIMS_PATH, LEGAL_PAGES } from '../data/legal.ts'
import { DELIVERY_ENABLED, STORES } from '../data/menu.ts'
import { mapsUrl } from '../lib/maps.ts'
import { ArrowIcon, FacebookIcon, InstagramIcon, PhoneIcon, PinIcon, TikTokIcon } from './icons.tsx'

const SOCIAL = [
  { label: 'Instagram', href: BRAND.instagram, Icon: InstagramIcon },
  { label: 'Facebook', href: BRAND.facebook, Icon: FacebookIcon },
  { label: 'TikTok', href: BRAND.tiktok, Icon: TikTokIcon },
]

const PAGES = [
  { label: 'Pedir helado', path: '/pedir' },
  { label: 'Sabores', path: '/#sabores' },
  { label: 'Nuestras sedes', path: '/#sedes' },
  { label: 'Nosotros', path: '/nosotros' },
  { label: 'Mi pedido', path: '/checkout' },
  { label: 'Ingresar', path: '/login' },
]

const YEAR = new Date().getFullYear()
// En el pie solo va la sede principal; las demás se ven en la sección de sedes.
const MAIN_STORE = STORES.find((s) => s.main) ?? STORES[0]

function LinkColumn({ title, links }: { title: string; links: { path: string; title?: string; label?: string }[] }) {
  return (
    <nav className="footer-col" aria-label={title}>
      <h4>{title}</h4>
      <ul className="footer-links">
        {links.map((l) => (
          <li key={l.path}>
            <Link to={l.path}>
              <ChevronRightIcon />
              <span>{l.label ?? l.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-stripe" aria-hidden="true" />
      <div className="footer-inner">
        <div className="footer-brand">
          <img className="footer-logo-img" src={`${import.meta.env.BASE_URL}images/logo-blu.jpg`} alt={`${BRAND.name}: ${BRAND.tagline}`} width={112} height={112} />
          <p className="footer-about">Gelatos y sorbettos artesanales, hechos a diario con ingredientes locales. {DELIVERY_ENABLED ? 'Delivery o recojo en tienda.' : 'Recojo en tienda.'}</p>
          <ul className="footer-social">
            {SOCIAL.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <LinkColumn title="Información" links={PAGES} />
        <LinkColumn title="Legal" links={LEGAL_PAGES} />

        <div className="footer-col">
          <h4>Contacto</h4>
          <ul className="footer-contact">
            <li>
              <span className="contact-ico">
                <PinIcon />
              </span>
              <span>
                <a href={mapsUrl(MAIN_STORE.address)} target="_blank" rel="noreferrer">
                  {MAIN_STORE.address}
                </a>
                <small className="footer-store-note">
                  Sede principal · <Link to="/#sedes">Ver las {STORES.length} sedes</Link>
                </small>
              </span>
            </li>
            <li>
              <span className="contact-ico">
                <PhoneIcon />
              </span>
              <a href={BRAND.phoneHref}>{BRAND.phone}</a>
            </li>
            <li>
              <span className="contact-ico">
                <MailOutlinedIcon />
              </span>
              <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-claims-wrap">
        <Link to={CLAIMS_PATH} className="footer-claims">
          <span className="footer-claims-ico">
            <MenuBookOutlinedIcon />
          </span>
          <span className="footer-claims-text">
            <strong>Libro de Reclamaciones</strong>
            <small>¿Tuviste algún problema? Mira cómo presentar tu reclamo o queja.</small>
          </span>
          <span className="footer-claims-go">
            Ir al libro <ArrowIcon />
          </span>
        </Link>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <div>
            <p>
              © {YEAR} {BRAND.name}: {BRAND.tagline}. Todos los derechos reservados.
            </p>
            <p className="footer-legal-data">
              <span>Razón social: {BRAND.legalName}</span>
              <span>RUC: {BRAND.ruc}</span>
            </p>
          </div>
          <button type="button" className="footer-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Volver arriba
            <span>
              <ArrowUpwardIcon />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
