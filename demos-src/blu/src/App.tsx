import { Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer.tsx'
import Header from './components/Header.tsx'
import WhatsAppButton from './components/WhatsAppButton.tsx'
import { PageErrorBoundary, PageLoading } from './components/PageStatus.tsx'
import { lazyPage } from './lib/lazyPage.ts'
// La portada va en la descarga inicial; las demás páginas se descargan al abrirlas.
import Home from './pages/Home.tsx'

const About = lazyPage(() => import('./pages/About.tsx'))
const Checkout = lazyPage(() => import('./pages/Checkout.tsx'))
const Confirmation = lazyPage(() => import('./pages/Confirmation.tsx'))
const ForgotPassword = lazyPage(() => import('./pages/ForgotPassword.tsx'))
const Legal = lazyPage(() => import('./pages/Legal.tsx'))
const Login = lazyPage(() => import('./pages/Login.tsx'))
const Order = lazyPage(() => import('./pages/Order.tsx'))
const Profile = lazyPage(() => import('./pages/Profile.tsx'))
const Register = lazyPage(() => import('./pages/Register.tsx'))
const VerifyEmail = lazyPage(() => import('./pages/VerifyEmail.tsx'))

// En login y registro no se muestran el header, el footer ni la burbuja de WhatsApp.
const AUTH_ROUTES = ['/login', '/registro', '/verificar', '/recuperar']
// Durante el pedido tampoco se muestra la burbuja de WhatsApp: queda junto a los botones de avanzar y se puede tocar sin querer.
const ORDER_FLOW_ROUTES = ['/pedir', '/checkout']

function App() {
  const { pathname, hash } = useLocation()
  const isAuth = AUTH_ROUTES.includes(pathname)
  const inOrderFlow = ORDER_FLOW_ROUTES.includes(pathname)

  // Al cambiar de pagina sube al inicio; si hay #seccion, baja hasta ella.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <>
      {!isAuth && <Header />}
      <main>
        <PageErrorBoundary path={pathname}>
          <Suspense fallback={<PageLoading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/nosotros" element={<About />} />
              <Route path="/pedir" element={<Order />} />
              <Route path="/perfil" element={<Profile />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/pedido-confirmado" element={<Confirmation />} />
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Register />} />
              <Route path="/verificar" element={<VerifyEmail />} />
              <Route path="/recuperar" element={<ForgotPassword />} />
              <Route path="/legal/:documento" element={<Legal />} />
              <Route path="/libro-de-reclamaciones" element={<Legal />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </PageErrorBoundary>
      </main>
      {!isAuth && <Footer />}
      {!isAuth && !inOrderFlow && <WhatsAppButton />}
    </>
  )
}

export default App