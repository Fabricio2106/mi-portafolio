import { createTheme } from '@mui/material/styles'

// Tema MUI con la paleta de BLU. Los componentes MUI heredan estos colores y tipografias.
export const theme = createTheme({
  palette: {
    primary: { main: '#4a8ac8', dark: '#3b78b8', light: '#A9C9E8', contrastText: '#ffffff' },
    secondary: { main: '#E8A0B5', contrastText: '#333333' },
    background: { default: '#ffffff', paper: '#ffffff' },
    text: { primary: '#333333', secondary: '#5a6270' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"DM Sans", system-ui, sans-serif',
    h1: { fontFamily: '"Fraunces", Georgia, serif', fontWeight: 600 },
    h2: { fontFamily: '"Fraunces", Georgia, serif', fontWeight: 600 },
    h3: { fontFamily: '"Fraunces", Georgia, serif', fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999 } },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: '1px solid #A9C9E8' } } },
  },
})
