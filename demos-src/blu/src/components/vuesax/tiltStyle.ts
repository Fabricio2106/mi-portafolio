import type { CSSProperties } from 'react'

// La tarjeta de Vuesax solo aporta la inclinación 3D: se anulan su fondo, borde y relleno.
export const tiltStyle = (radius: string) =>
  ({
    '--card-pad-md': '0px',
    '--ctrl-r-md': radius,
    '--bg-card': 'transparent',
    '--border': 'transparent',
    '--card-fg': '#333333',
    '--text-secondary': '#333333',
    '--ui-accent': '#4a8ac8',
    display: 'grid',
  }) as CSSProperties
