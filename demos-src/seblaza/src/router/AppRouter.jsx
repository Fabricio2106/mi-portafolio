import { createBrowserRouter } from "react-router-dom";
import { MainLayout } from "../layout/MainLayout";
import { AuthLayout } from "../layout/AuthLayout";
import AdminLayout from "../layout/AdminLayout";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { ProtectedAdminRoute } from "../components/ProtectedAdminRoute";

import Home from "../pages/Home";
import Login from "../pages/Login";
import { Product } from "../pages/Product";
import { Entrega } from "../pages/Entrega";
import Pago from "../pages/Pago";
//import { DetallePago } from "../pages/DetallePago";
import Contacto from "../pages/Contacto";
import Registro from "../pages/Registro";
import ComprarAhora from "../pages/ComprarAhora";
import Carrito from "../pages/Carrito";
import MiPerfil from "../pages/MiPerfil";
import MisPedidos from "../pages/MisPedidos";
import MisResenas from "../pages/MisResenas";
import NotFound from "../pages/NotFound";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminProducts from "../pages/admin/AdminProducts";
import AdminClientes from "../pages/admin/AdminClientes";
import AdminPedidos from "../pages/admin/AdminPedidos";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "producto/:id", element: <Product /> },
      { path: "producto/:id/comprar", element: <ComprarAhora /> },
      { path: "producto/:id/pago", element: <Pago /> },
      { path: "carrito", element: <Carrito /> },
      { path: "carrito/pago", element: <Pago /> },
      { path: "contacto", element: <Contacto /> },
      { 
        path: "mi-perfil", 
        element: (
          <ProtectedRoute>
            <MiPerfil />
          </ProtectedRoute>
        ) 
      },
      { 
        path: "mis-pedidos", 
        element: (
          <ProtectedRoute>
            <MisPedidos />
          </ProtectedRoute>
        ) 
      },
      { 
        path: "mis-resenas", 
        element: (
          <ProtectedRoute>
            <MisResenas />
          </ProtectedRoute>
        ) 
      },
    ],
  },
  {
    path: "ingreso",
    element: <AuthLayout />,
    children: [
      { index: true, element: <Login /> },
      { path: "registro", element: <Registro /> },
    ],
  },
  {
    path: "producto/:id/entrega",
    element: <AuthLayout />,
    children: [
      { index: true, element: <Entrega /> },
      //{ path: "pago", element: <Pago /> },
      //{ path: "pago/detalle", element: <DetallePago /> },
    ],
  },
  {
    path: "/admin",
    element: (
      <ProtectedAdminRoute>
        <AdminLayout />
      </ProtectedAdminRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "dashboard", element: <AdminDashboard /> },
      { path: "pedidos", element: <AdminPedidos /> },
      { path: "productos", element: <AdminProducts /> },
      { path: "clientes", element: <AdminClientes /> },
      { path: "configuracion", element: <div className="p-4"><h2>Configuración</h2><p>Próximamente...</p></div> },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
], { basename: import.meta.env.BASE_URL.replace(/[/]$/, "") });

export default router;