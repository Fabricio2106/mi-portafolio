import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Button from '@mui/material/Button'
import { DELIVERY_ENABLED } from '../data/menu.ts'

/** Estructura comun de login y registro: panel de marca + formulario. */
export default function AuthLayout({
  title,
  subtitle,
  alt,
  wide = false,
  children,
}: {
  title: string
  subtitle: string
  alt: ReactNode
  /** Formulario mas ancho (el registro tiene mas campos). */
  wide?: boolean
  children: ReactNode
}) {
  return (
    <section className="auth-page">
      <div className="auth-side" aria-hidden="true">
        <span className="auth-dot auth-dot-pink" />
        <span className="auth-dot auth-dot-sky" />
        <img className="auth-logo" src={`${import.meta.env.BASE_URL}images/logo-blu.jpg`} alt="" width={240} height={240} />
        <div className="auth-claim">
          <div>
            <h2>
              El gelato del <em>barrio</em>
            </h2>
            <p>{DELIVERY_ENABLED ? 'Pide tu pote con delivery o recojo en tienda.' : 'Pide tu pote y recógelo en tu sede.'}</p>
          </div>
        </div>
      </div>
      <div className="auth-main">
        <Button component={Link} to="/" size="small" sx={{ position: 'absolute', top: 20, left: 20 }}>
          ← Volver al inicio
        </Button>
        <div className={wide ? 'auth auth-wide' : 'auth'}>
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
          <p className="auth-alt">{alt}</p>
        </div>
      </div>
    </section>
  )
}
