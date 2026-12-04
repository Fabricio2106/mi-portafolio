import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet, redirect } from '@tanstack/react-router'
import './index.css'
import RegisterPage from './routes/Register'
import LoginPage from './routes/Login'
import AdminPage from './routes/Admin'

const rootRoute = createRootRoute({ component: () => <Outlet /> })

const registerRoute = createRoute({ getParentRoute: () => rootRoute, path: '/r/$eventId', component: RegisterPage })
const loginRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin/login', component: LoginPage })
const adminRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin', component: AdminPage })
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/admin' })
  },
})

const router = createRouter({
  routeTree: rootRoute.addChildren([indexRoute, registerRoute, loginRoute, adminRoute]),
  basepath: import.meta.env.BASE_URL.replace(/[/]$/, ''),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
)
