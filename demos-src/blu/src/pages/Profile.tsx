import { Navigate, useSearchParams } from 'react-router-dom'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import LogoutIcon from '@mui/icons-material/Logout'
import { getToken } from '../api.ts'
import { useAuth } from '../auth/AuthContext.tsx'
import MyData from '../components/MyData.tsx'
import MyOrders from '../components/MyOrders.tsx'
import { TABS_STYLE } from '../components/tabsStyle.ts'
import { VsTabsGooey } from '../components/vuesax/VsTabsGooey.tsx'

const TABS = [
  { label: 'Mis datos', value: 'datos' },
  { label: 'Mis pedidos', value: 'pedidos' },
]

/** Perfil del cliente: sus datos y sus pedidos. Necesita sesión iniciada. */
export default function Profile() {
  const { user, ready, logout } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get('ver') === 'pedidos' ? 'pedidos' : 'datos'

  if (!ready) return null
  // Sin sesión se pide ingresar y luego se vuelve al perfil.
  if (!user && !getToken()) return <Navigate to={`/login?volver=${encodeURIComponent(tab === 'pedidos' ? '/perfil?ver=pedidos' : '/perfil')}`} replace />
  if (!user) return null

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 6 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main', fontWeight: 700, fontSize: '1.5rem' }} aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h1" sx={{ fontSize: { xs: '1.6rem', md: '2.2rem' } }}>
            Hola, {user.name.split(' ')[0]}
          </Typography>
          <Typography color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
            {user.email}
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<LogoutIcon />} onClick={logout} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          Cerrar sesión
        </Button>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
        <VsTabsGooey
          tabs={TABS}
          active={tab}
          value={tab}
          size="lg"
          color="#4a8ac8"
          style={TABS_STYLE}
          aria-label="Secciones del perfil"
          onChange={(e) => setParams(e.detail.value === 'pedidos' ? { ver: 'pedidos' } : {}, { replace: true })}
        />
      </Box>

      {tab === 'datos' ? <MyData /> : <MyOrders />}
    </Container>
  )
}
