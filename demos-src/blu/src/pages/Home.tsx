import { useState } from 'react'
import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import FlavorGallery from '../components/FlavorGallery.tsx'
import HeroArt from '../components/HeroArt.tsx'
import PoteImage from '../components/PoteImage.tsx'
import StoresMap from '../components/StoresMap.tsx'
import { TABS_STYLE } from '../components/tabsStyle.ts'
import { VsAnimScrollRevealText } from '../components/vuesax/VsAnimScrollRevealText.tsx'
import { tiltStyle } from '../components/vuesax/tiltStyle.ts'
import { VsCardTilt3D } from '../components/vuesax/VsCardTilt3D.tsx'
import { VsTabsGooey } from '../components/vuesax/VsTabsGooey.tsx'
import { BRAND } from '../data/brand.ts'
import { FLAVORS, GELATOS, SORBETES } from '../data/flavors.ts'
import { DELIVERY_ENABLED, PRESENTATIONS } from '../data/menu.ts'
import { flavorsLabel, formatPrice } from '../lib/format.ts'

const STEPS = [
  { n: '01', title: 'Elige tu sede', text: 'Cada sede tiene sus propios sabores.' },
  { n: '02', title: 'Elige tu pote', text: 'Personal, mediano o grande.' },
  { n: '03', title: 'Escoge los sabores', text: 'Los que hay en la sede que elegiste.' },
  DELIVERY_ENABLED
    ? { n: '04', title: 'Delivery o recojo', text: 'Te lo llevamos o lo recoges en tu sede.' }
    : { n: '04', title: 'Recoge y paga', text: 'Pasa por tu pedido y paga en tienda.' },
]

// Pestañas de sabores. En el móvil van con el nombre corto para que entren.
const FLAVOR_TABS = [
  { label: 'Sorbettos · a base de fruta', value: 'sorbetes' },
  { label: 'Gelatos · a base de leche', value: 'gelatos' },
]
const FLAVOR_TABS_SHORT = [
  { label: 'Sorbettos', value: 'sorbetes' },
  { label: 'Gelatos', value: 'gelatos' },
]

const grid = (min: string) => ({
  display: 'grid',
  gap: 2.5,
  gridTemplateColumns: `repeat(auto-fit, minmax(${min}, 1fr))`,
})

function SectionHead({ eyebrow, title, light }: { eyebrow: string; title: string; light?: boolean }) {
  return (
    <Box sx={{ textAlign: 'center', mb: { xs: 3, md: 5 } }}>
      <Typography
        variant="overline"
        sx={{ fontWeight: 700, letterSpacing: 2, color: light ? 'primary.light' : 'primary.main' }}
      >
        {eyebrow}
      </Typography>
      <Typography variant="h2" sx={{ fontSize: { xs: '1.9rem', md: '2.5rem' }, color: light ? '#fff' : 'text.primary' }}>
        {title}
      </Typography>
    </Box>
  )
}

export default function Home() {
  const [tab, setTab] = useState<'sorbetes' | 'gelatos'>('sorbetes')
  const wideTabs = useMediaQuery('(min-width:600px)')
  const shown = tab === 'sorbetes' ? SORBETES : GELATOS

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="pill">Gelatería artesanal</p>
            <h1>
              El gelato del <em>barrio</em>, ahora a un clic
            </h1>
            <p className="hero-text">
              Gelatos y sorbettos con sabores clásicos y frutas locales. Arma tu pote y recógelo en tu sede favorita.
            </p>
            <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', mb: 2.5 }}>
              <Button component={Link} to="/pedir" variant="contained" size="large">
                {DELIVERY_ENABLED ? 'Pedir ahora' : 'Pedir para recoger'}
              </Button>
              <Button component="a" href="#presentaciones" variant="outlined" size="large">
                Ver presentaciones
              </Button>
            </Stack>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="blob blob-1" />
            <div className="blob blob-2" />
            <HeroArt />
            <span className="float-chip chip-a">Sorbettos de fruta</span>
            <span className="float-chip chip-b">Gelatos de leche</span>
          </div>
        </div>
      </section>

      <div className="ribbon-wrap" aria-hidden="true">
      <div className="ribbon">
        <div className="ribbon-track">
          {[...FLAVORS, ...FLAVORS].map((f, i) => (
            <span key={i}>
              {f.name} <i>✦</i>
            </span>
          ))}
        </div>
      </div>
      </div>

      <Container maxWidth="lg" component="section" id="presentaciones" sx={{ py: { xs: 6, md: 9 } }}>
        <SectionHead eyebrow="Para llevar" title="Elige el tamaño que va contigo" />
        <Box sx={grid('240px')}>
          {PRESENTATIONS.map((p) => (
            <VsCardTilt3D key={p.id} title="" radius="rounded" interactive={false} style={tiltStyle('16px')}>
            <Card sx={{ height: '100%' }}>
              <CardActionArea component={Link} to={`/pedir?p=${p.id}`} sx={{ p: 3, textAlign: 'center' }}>
                <Box sx={{ height: 150, display: 'grid', placeItems: 'center', bgcolor: '#e8f1fa', borderRadius: 3, mb: 2, '& svg, & img': { height: 140, width: 'auto' } }}>
                  <PoteImage presentation={p} />
                </Box>
                <Typography variant="h3" sx={{ fontSize: '1.4rem' }}>
                  {p.name}
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 1 }}>
                  {p.ml} ml · {flavorsLabel(p.maxFlavors)}
                </Typography>
                <Typography variant="h5" sx={{ color: 'primary.main', fontWeight: 700, mb: 2 }}>
                  {formatPrice(p.price)}
                </Typography>
                <Button component="span" variant="contained" fullWidth>
                  Elegir
                </Button>
              </CardActionArea>
            </Card>
            </VsCardTilt3D>
          ))}
        </Box>
      </Container>

      <Box sx={{ bgcolor: '#e8f1fa', py: { xs: 6, md: 9 } }}>
        <Container maxWidth="lg">
          <SectionHead eyebrow="Cómo pedir" title="Así de fácil" />
          <Box sx={grid('220px')}>
            {STEPS.map((s) => (
              <Card key={s.n} sx={{ p: 3 }}>
                <Typography sx={{ fontFamily: '"Fraunces", serif', fontSize: '2.6rem', fontWeight: 700, color: 'secondary.main', lineHeight: 1 }}>
                  {s.n}
                </Typography>
                <Typography variant="h6" sx={{ mt: 1, fontWeight: 700 }}>
                  {s.title}
                </Typography>
                <Typography color="text.secondary">{s.text}</Typography>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" component="section" id="sabores" sx={{ py: { xs: 6, md: 9 } }}>
        <SectionHead eyebrow="Vitrina" title="Sabores de vitrina" />
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <VsTabsGooey
            tabs={wideTabs ? FLAVOR_TABS : FLAVOR_TABS_SHORT}
            active={tab}
            value={tab}
            size="lg"
            color="#4a8ac8"
            style={TABS_STYLE}
            aria-label="Tipo de sabor"
            onChange={(e) => setTab(e.detail.value)}
          />
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: -1.5, mb: 3 }}>
          La sede principal (Barranco) tiene todos los sabores; en las demás sedes varían.
        </Typography>
        <FlavorGallery names={shown} kind={tab === 'sorbetes' ? 'sorbete' : 'gelato'} />
        <Card sx={{ mt: 5, p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', bgcolor: '#fbe3ea', borderColor: 'secondary.main' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Y también café
            </Typography>
            <Typography color="text.secondary">Muy pronto podrás pedir nuestros cafés junto con tu helado.</Typography>
          </Box>
          <Chip label="Próximamente" color="secondary" />
        </Card>
      </Container>

      <Box sx={{ bgcolor: 'primary.main', color: '#fff', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg" sx={{ display: 'grid', gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' }, alignItems: 'center' }}>
          <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
            <Typography variant="overline" sx={{ fontWeight: 700, letterSpacing: 2, color: '#fbe3ea' }}>
              La marca
            </Typography>
            <Typography variant="h2" sx={{ fontSize: { xs: '1.9rem', md: '2.5rem' }, mb: 2 }}>
              {BRAND.name}: <Box component="em" sx={{ color: '#fbe3ea' }}>{BRAND.tagline}</Box>
            </Typography>
            <Box sx={{ maxWidth: 620, mx: { xs: 'auto', md: 0 } }}>
              <VsAnimScrollRevealText
                text="Gelatos y sorbettos de estilo italiano, hechos a diario con ingredientes locales."
                fontWeight={700}
                activeColor="#ffffff"
                dimColor="#fbe3ea"
                dimOpacity={0.08}
                blur={12}
                stagger={1.3}
                bgColor="transparent"
                borderRadius={0}
                theme="dark"
              />
            </Box>
            <Button component={Link} to="/nosotros" variant="contained" color="secondary" size="large" sx={{ mt: 3 }}>
              Conoce nuestra historia
            </Button>
          </Box>
          <Box
            component="img"
            src={`${import.meta.env.BASE_URL}images/logo-blu.jpg`}
            alt=""
            width={220}
            height={220}
            sx={{ width: { xs: 160, md: 220 }, height: 'auto', aspectRatio: '1', borderRadius: '36px', justifySelf: 'center', boxShadow: '0 0 0 8px rgba(255,255,255,.16), 0 24px 40px -18px rgba(18,40,74,.55)' }}
          />
        </Container>
      </Box>

      <Container maxWidth="lg" component="section" id="sedes" sx={{ py: { xs: 6, md: 9 } }}>
        <SectionHead eyebrow="Encuéntranos" title="Nuestras sedes" />
        <StoresMap />
      </Container>
    </>
  )
}
