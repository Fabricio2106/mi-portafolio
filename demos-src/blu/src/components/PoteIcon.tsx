import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon'

/** Icono de pote de helado: tapa, vaso y una bola asomando. Se usa igual que los iconos de MUI. */
export default function PoteIcon(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M12 2.5c-2.4 0-4.2 1.7-4.4 3.9-.9.2-1.6 1-1.6 2h12c0-1-.7-1.8-1.6-2-.2-2.2-2-3.9-4.4-3.9Z" />
      <path d="M4 10.5h16a.9.9 0 0 1 .9.9v.2a.9.9 0 0 1-.9.9h-.5l-1.3 8.1a1.6 1.6 0 0 1-1.6 1.4H7.4a1.6 1.6 0 0 1-1.6-1.4L4.5 12.5H4a.9.9 0 0 1-.9-.9v-.2a.9.9 0 0 1 .9-.9Z" />
    </SvgIcon>
  )
}
