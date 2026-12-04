// features/dashboard/pages/WarehouseDashboardPage.tsx
// Dashboard de almacén (PB23): estado actual del stock y lo que se movió en un período.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { AlertTriangle, Boxes, Package, RefreshCw, Wallet } from 'lucide-react'
import { Button } from '@components/ui/Button'
import { PageHeader } from '@components/ui/Form'
import { KpiCard } from '@features/dashboard/components/KpiCard'
import { SectionCard } from '@features/dashboard/components/SectionCard'
import { Skeleton } from '@features/dashboard/components/Skeleton'
import { chartGrid, chartTick } from '@features/dashboard/components/dashboardUi'
import { useWarehouseDashboard } from '@features/dashboard/hooks/useDashboard'
import { useUIStore } from '@store/ui.store'
import { formatCurrency, formatDate, formatNumber } from '@lib/utils'

const pad = (n: number) => String(n).padStart(2, '0')
// Fecha local como yyyy-MM-dd (toISOString usaría UTC y de noche cambiaría de día)
const toDateInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

function lastThirtyDays() {
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29)
  return { from: toDateInput(start), to: toDateInput(today) }
}

const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="py-10 text-center text-sm text-[var(--text-muted)]">{children}</p>
)

export default function WarehouseDashboardPage() {
  const [draft, setDraft]     = useState(lastThirtyDays)
  const [applied, setApplied] = useState(lastThirtyDays)
  const isDark = useUIStore(s => s.theme === 'dark')
  const { data, isLoading, isFetching, isError, refetch } = useWarehouseDashboard(applied)

  const invalidRange = !draft.from || !draft.to || draft.from > draft.to

  // "Actualizar" aplica el rango nuevo; si es el mismo, vuelve a pedir los datos
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (invalidRange) return
    if (draft.from === applied.from && draft.to === applied.to) refetch()
    else setApplied(draft)
  }

  const chartData = data?.daily.map(d => ({ ...d, label: formatDate(d.date, 'dd/MM') })) ?? []
  const hasMovement = !!data && data.totalEntries + data.totalExits > 0
  const maxMoved = data?.topMoved[0]?.quantity ?? 0

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader title="Dashboard de almacén" subtitle="Estado del stock y lo que entró y salió en el período." />

      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="warehouse-from" className="field-label">Desde</label>
          <input id="warehouse-from" type="date" className="field-input" value={draft.from} max={draft.to || undefined}
            onChange={e => setDraft(d => ({ ...d, from: e.target.value }))} />
        </div>
        <div>
          <label htmlFor="warehouse-to" className="field-label">Hasta</label>
          <input id="warehouse-to" type="date" className="field-input" value={draft.to} min={draft.from || undefined}
            onChange={e => setDraft(d => ({ ...d, to: e.target.value }))} />
        </div>
        <Button type="submit" className="ml-auto" disabled={invalidRange} loading={isFetching && !isLoading}
          leftIcon={<RefreshCw className="w-4 h-4" />}>
          Actualizar
        </Button>
      </form>

      {invalidRange && (
        <p className="text-xs text-[var(--danger)]">La fecha de inicio no puede ser posterior a la fecha de fin.</p>
      )}
      {isError && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          No se pudo cargar el dashboard. Revisa el rango (un año como máximo) y presiona Actualizar.
        </p>
      )}

      {/* Indicadores del estado actual */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <KpiCard title="Productos activos" value={data ? formatNumber(data.activeProducts) : '—'}
          sub="En el catálogo" icon={<Package />} tone="accent" delay={0} />
        <KpiCard title="Stock crítico" value={data ? formatNumber(data.criticalCount) : '—'}
          sub={data && data.criticalCount > 0 ? 'En su mínimo o por debajo' : 'Todo dentro del mínimo'}
          icon={<AlertTriangle />} tone={data && data.criticalCount > 0 ? 'danger' : 'neutral'} delay={0.05} />
        <KpiCard title="Valor del inventario" value={data ? formatCurrency(data.inventoryValue) : '—'}
          sub="Stock actual por su costo" icon={<Wallet />} tone="success" delay={0.1} />
      </div>

      {/* Entradas y salidas del período */}
      <SectionCard
        title="Entradas y salidas"
        sub={`Del ${formatDate(applied.from)} al ${formatDate(applied.to)}. Las salidas incluyen las ventas.`}
        right={data && (
          <div className="flex gap-4 text-sm">
            <span className="text-[var(--success)] font-semibold">Entradas: {formatNumber(data.totalEntries)}</span>
            <span className="text-[var(--danger)] font-semibold">Salidas: {formatNumber(data.totalExits)}</span>
          </div>
        )}
      >
        {isLoading ? <Skeleton h={260} /> : !hasMovement ? <Empty>No hubo movimientos en este período.</Empty> : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid {...chartGrid(isDark)} vertical={false} />
              <XAxis dataKey="label" tick={chartTick} tickLine={false} axisLine={false} minTickGap={16} />
              <YAxis tick={chartTick} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'var(--bg-subtle)' }}
                contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 10 }}
                labelStyle={{ color: 'var(--text-muted)' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="entries" name="Entradas" fill="var(--success)" radius={[3, 3, 0, 0]} />
              <Bar dataKey="exits" name="Salidas" fill="var(--danger)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </SectionCard>

      <div className="grid gap-4 grid-cols-1 xl:grid-cols-2 items-start">
        <SectionCard title="Stock crítico" sub="Del más urgente al menos urgente">
          {isLoading ? <Skeleton h={220} /> : !data?.critical.length ? <Empty>Ningún producto está bajo su mínimo.</Empty> : (
            <ul className="max-h-96 overflow-y-auto divide-y divide-[var(--border)]">
              {data.critical.map(p => (
                <li key={p.productId}>
                  {/* Abre la guía de entrada con este producto ya elegido */}
                  <Link to={`/inventory?action=entry&productId=${p.productId}`}
                    className="flex items-center justify-between gap-3 py-2.5 hover:bg-[var(--bg-subtle)] rounded-lg px-2">
                    <span className="min-w-0">
                      <span className="block text-sm font-medium truncate text-[var(--text-primary)]">{p.name}</span>
                      <span className="block text-xs font-mono text-[var(--text-muted)]">{p.code}</span>
                    </span>
                    <span className="text-right shrink-0">
                      <span className="block text-sm font-bold text-[var(--danger)]">{p.stock} en stock</span>
                      <span className="block text-xs text-[var(--text-muted)]">mínimo {p.minimumStock}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Productos con más movimiento" sub="Los 5 primeros del período: entradas más salidas">
          {isLoading ? <Skeleton h={220} /> : !data?.topMoved.length ? <Empty>No hubo movimientos en este período.</Empty> : (
            <ol className="space-y-3">
              {data.topMoved.map((p, i) => (
                <li key={p.productId}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Boxes className="w-4 h-4 shrink-0 text-[var(--accent)]" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-[var(--text-primary)]">{i + 1}. {p.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {p.code} · entraron {p.entries} · salieron {p.exits}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-bold shrink-0 text-[var(--text-primary)]">{p.quantity} und.</p>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-[var(--bg-subtle)]">
                    <div className="h-full rounded-full bg-[var(--accent)]"
                      style={{ width: `${maxMoved ? (p.quantity / maxMoved) * 100 : 0}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
