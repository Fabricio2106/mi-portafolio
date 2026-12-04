import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Avatar from '@mui/material/Avatar'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Toolbar from '@mui/material/Toolbar'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close'
import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined'
import { useAuth } from '../auth/AuthContext.tsx'
import { useCart } from '../cart/CartContext.tsx'

const LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Presentaciones', to: '/#presentaciones' },
  { label: 'Sabores', to: '/#sabores' },
  { label: 'Sedes', to: '/#sedes' },
  { label: 'Nosotros', to: '/nosotros' },
]

export default function Header() {
  const { user, logout } = useAuth()
  const { count } = useCart()
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Al bajar, el header pasa de transparente a azul sólido con sombra.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const close = () => setOpen(false)
  const firstName = user?.name.split(' ')[0]
  const solid = scrolled || open

  // Marca el enlace de la página (o sección) donde está la persona.
  const isActive = (to: string) => {
    if (to === '/nosotros') return pathname === '/nosotros'
    if (pathname !== '/') return false
    if (to === '/') return !hash
    return to === `/${hash}`
  }

  // Dos juegos de colores: sobre el contenido (transparente) y con scroll (azul sólido).
  const c = solid
    ? { text: '#fff', hover: '#fbe3ea', pill: 'rgba(255,255,255,.12)', pillBorder: 'rgba(255,255,255,.28)', active: 'rgba(255,255,255,.22)', activeText: '#fff', line: 'rgba(255,255,255,.55)' }
    : { text: '#1f4a78', hover: '#4a8ac8', pill: 'rgba(74,138,200,.08)', pillBorder: 'rgba(74,138,200,.25)', active: '#4a8ac8', activeText: '#fff', line: 'rgba(74,138,200,.6)' }

  return (
    <>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          bgcolor: solid ? 'primary.main' : 'transparent',
          color: c.text,
          borderBottom: '3px solid',
          borderColor: solid ? '#E8A0B5' : 'transparent',
          boxShadow: solid ? '0 10px 24px -14px rgba(18,40,74,.7)' : 'none',
          transition: 'background-color .3s, box-shadow .3s, border-color .3s, color .3s',
        }}
      >
        <Toolbar
          disableGutters
          sx={{ width: '100%', maxWidth: 1080, mx: 'auto', px: { xs: 2, md: 3 }, minHeight: { xs: 64, md: 76 }, display: 'grid', gridTemplateColumns: { xs: '1fr auto', md: 'auto 1fr auto' }, alignItems: 'center', gap: { xs: 1, md: 3 } }}
        >
          <Box component={Link} to="/" onClick={close} aria-label="BLU: il gelato del barrio, ir al inicio" sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none', justifySelf: 'start' }}>
            <Box
              component="img"
              src={`${import.meta.env.BASE_URL}images/logo-blu.jpg`}
              alt="BLU: il gelato del barrio"
              width={52}
              height={52}
              sx={{ width: { xs: 44, md: 52 }, height: { xs: 44, md: 52 }, borderRadius: '14px', display: 'block', transition: 'transform .3s, box-shadow .3s', boxShadow: solid ? '0 0 0 3px rgba(255,255,255,.28)' : '0 6px 14px -6px rgba(31,74,120,.5)', '&:hover': { transform: 'scale(1.05)' } }}
            />
          </Box>

          <Box component="nav" aria-label="Principal" sx={{ display: { xs: 'none', md: 'flex' }, justifySelf: 'center', alignItems: 'center', gap: 0.25, p: 0.5, borderRadius: 999, bgcolor: c.pill, border: 1, borderColor: c.pillBorder, backdropFilter: 'blur(8px)', transition: 'background-color .3s, border-color .3s' }}>
            {LINKS.map((l) => {
              const active = isActive(l.to)
              return (
                <Button
                  key={l.to}
                  component={Link}
                  to={l.to}
                  color="inherit"
                  aria-current={active ? 'page' : undefined}
                  sx={{
                    px: 1.75,
                    fontWeight: 700,
                    borderRadius: 999,
                    color: active ? c.activeText : c.text,
                    bgcolor: active ? c.active : 'transparent',
                    transition: 'all .3s',
                    '&:hover': { bgcolor: active ? c.active : c.pill, color: active ? c.activeText : c.hover },
                  }}
                >
                  {l.label}
                </Button>
              )
            })}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
            <IconButton component={Link} to="/checkout" aria-label={`Mi pedido, ${count} productos`} sx={{ bgcolor: solid ? '#fff' : 'primary.main', color: solid ? 'primary.dark' : '#fff', transition: 'all .3s', '&:hover': { bgcolor: '#fbe3ea', color: 'primary.dark' } }}>
              <Badge badgeContent={count} color="secondary">
                <ShoppingBagOutlinedIcon fontSize="small" />
              </Badge>
            </IconButton>
            {user ? (
              <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1, p: 0.5, borderRadius: 999, bgcolor: c.pill, border: 1, borderColor: c.pillBorder, transition: 'all .3s' }}>
                <Box component={Link} to="/perfil" aria-label={`Mi perfil: ${firstName}`} title="Mi perfil" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'inherit', textDecoration: 'none', borderRadius: 999 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: solid ? '#fbe3ea' : 'primary.main', color: solid ? 'primary.dark' : '#fff', fontWeight: 700 }} aria-hidden="true">
                    {firstName?.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography sx={{ fontWeight: 700, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{firstName}</Typography>
                </Box>
                <Tooltip title="Cerrar sesión">
                  <IconButton size="small" onClick={logout} aria-label="Cerrar sesión" sx={{ color: c.text, '&:hover': { bgcolor: c.pill } }}>
                    <LogoutIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            ) : (
              <Button
                component={Link}
                to="/login"
                variant={solid ? 'outlined' : 'contained'}
                size="small"
                sx={{ display: { xs: 'none', sm: 'inline-flex' }, transition: 'all .3s', ...(solid ? { color: '#fff', borderColor: c.line, '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.14)' } } : { boxShadow: 'none' }) }}
              >
                Ingresar
              </Button>
            )}
            <IconButton aria-label="Abrir menú" onClick={() => setOpen(true)} sx={{ display: { md: 'none' }, border: 1, borderColor: c.line, color: c.text }}>
              <MenuIcon fontSize="small" />
            </IconButton>
          </Box>
        </Toolbar>

        <Drawer anchor="right" open={open} onClose={close} slotProps={{ paper: { sx: { width: 270 } } }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
            <IconButton aria-label="Cerrar menú" onClick={close}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider />
          <List component="nav" aria-label="Menú móvil">
            {LINKS.map((l) => (
              <ListItemButton key={l.to} component={Link} to={l.to} onClick={close} selected={isActive(l.to)}>
                <ListItemText primary={l.label} slotProps={{ primary: { sx: { fontWeight: 700 } } }} />
              </ListItemButton>
            ))}
          </List>
          <Box sx={{ p: 2, mt: 'auto', display: 'grid', gap: 1 }}>
            {user && (
              <>
                <Button component={Link} to="/perfil" onClick={close} variant="contained" fullWidth>
                  Mi perfil
                </Button>
                <Button component={Link} to="/perfil?ver=pedidos" onClick={close} variant="outlined" fullWidth>
                  Mis pedidos
                </Button>
              </>
            )}
            {user ? (
              <Button
                variant="outlined"
                fullWidth
                onClick={() => {
                  logout()
                  close()
                }}
              >
                Salir ({firstName})
              </Button>
            ) : (
              <Button component={Link} to="/login" onClick={close} variant="outlined" fullWidth>
                Ingresar
              </Button>
            )}
            <Button component={Link} to="/pedir" onClick={close} variant="contained" color="secondary" fullWidth sx={{ color: '#333' }}>
              Pedir helado
            </Button>
          </Box>
        </Drawer>
      </AppBar>
      {/* Reserva el alto del header fijo para que no tape el contenido. */}
      <Box aria-hidden="true" sx={{ height: { xs: 67, md: 79 } }} />
    </>
  )
}
