import {
  Armchair,
  BarChart3,
  BellRing,
  BookOpen,
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileDown,
  Film,
  KeyRound,
  LayoutDashboard,
  Mail,
  MapPin,
  Package,
  QrCode,
  ServerCog,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Store,
  UserRound,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

// Cada función del sistema recibe un ícono según de qué trata. La primera regla que coincide gana;
// si ninguna coincide, se usa un ícono genérico.
const REGLAS: [RegExp, LucideIcon][] = [
  [/qr|ticket/, QrCode],
  [/punto de venta/, Store],
  [/reporte/, BarChart3],
  [/exportaci|csv/, FileDown],
  [/auditor/, ShieldCheck],
  [/permisos/, KeyRound],
  [/alertas/, BellRing],
  [/panel/, LayoutDashboard],
  [/libro|reclamaci/, BookOpen],
  [/llegar|legales/, MapPin],
  [/tiempo real|se actualiza/, Zap],
  [/cartelera|pel[ií]cula|tr[aá]iler/, Film],
  [/butaca|funci[oó]n/, Armchair],
  [/pedido en cuatro/, ClipboardList],
  [/carrito/, ShoppingCart],
  [/pago/, CreditCard],
  [/cuentas|inicio de sesi|perfil/, UserRound],
  [/correo|contacto/, Mail],
  [/rese[ñn]as/, Star],
  [/sabores por sede/, Store],
  [/cat[aá]logo|productos con|inventario|stock/, Package],
  [/pedidos/, ClipboardList],
  [/evento/, CalendarDays],
  [/invitad/, Users],
  [/servidor/, ServerCog],
];

export default function IconoFuncion({
  texto,
  className,
}: {
  texto: string;
  className?: string;
}) {
  const t = texto.toLowerCase();
  const Icono = REGLAS.find(([re]) => re.test(t))?.[1] ?? Sparkles;
  return <Icono className={className} aria-hidden="true" />;
}
