import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import './index.css'
import { theme } from './theme.ts'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthContext.tsx'
import { CartProvider } from './cart/CartContext.tsx'
import { NotifyProvider } from './components/Notifier.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/[/]$/, '')}>
        <AuthProvider>
          <CartProvider>
            <NotifyProvider>
              <App />
            </NotifyProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)