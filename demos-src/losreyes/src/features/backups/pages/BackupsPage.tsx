// features/backups/pages/BackupsPage.tsx
// Respaldos de la base de datos (PB25). Solo el administrador.
import { useEffect, useState } from 'react'
import { AlertTriangle, DatabaseBackup, RotateCcw, Save } from 'lucide-react'
import { Button } from '@components/ui/Button'
import { confirmDialog } from '@components/ui/confirm'
import { PageHeader, FormSection, Field } from '@components/ui/Form'
import {
  useBackups, useBackupSettings, useCreateBackup, useRestoreBackup, useSaveBackupSettings, backupErrorMessage,
} from '@features/backups/hooks/useBackups'
import { formatDateTime } from '@lib/utils'
import { formatSize, to12Hours } from '@features/backups/format'
import type { Backup, BackupType } from '@interfaces/api.types'

const COLUMNS = ['Fecha y hora', 'Archivo', 'Tamaño', 'Generado por', 'Tipo', 'Acciones']

const TYPES: Record<BackupType, { label: string; badge: string }> = {
  MANUAL:         { label: 'Manual',             badge: 'badge-brand' },
  AUTOMATIC:      { label: 'Automático',         badge: 'badge-info' },
  BEFORE_RESTORE: { label: 'Antes de restaurar', badge: 'badge-warning' },
}

function ErrorBox({ title, detail }: { title: string; detail: string }) {
  return (
    <div role="alert" className="flex gap-3 rounded-lg px-4 py-3 bg-[var(--danger-light)] border border-[var(--danger-border)]">
      <AlertTriangle className="w-5 h-5 shrink-0 text-[var(--danger)]" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[var(--danger)]">{title}</p>
        <p className="text-sm text-[var(--text-secondary)] break-words">{detail}</p>
      </div>
    </div>
  )
}

export default function BackupsPage() {
  const backups = useBackups()
  const settings = useBackupSettings()
  const create = useCreateBackup()
  const save = useSaveBackupSettings()
  const restore = useRestoreBackup()

  const handleRestore = async (backup: Backup) => {
    const ok = await confirmDialog({
      title: '¿Restaurar la base de datos?',
      description: `Se reemplazarán TODOS los datos actuales por los del respaldo del ${formatDateTime(backup.createdAt)}. `
        + 'Antes se guardará una copia de los datos actuales. Mientras dure, nadie podrá usar el sistema, '
        + 'y al terminar todos deberán iniciar sesión de nuevo.',
      confirmLabel: 'Restaurar',
      tone: 'danger',
    })
    if (ok) restore.mutate(backup.fileName)
  }

  const [enabled, setEnabled] = useState(false)
  const [time, setTime] = useState('02:00')
  const saved = settings.data
  const savedEnabled = saved?.enabled
  const savedTime = saved?.time

  // Solo cuando cambia lo guardado: la consulta periódica no borra lo que se está editando
  useEffect(() => {
    if (savedEnabled === undefined || savedTime === undefined) return
    setEnabled(savedEnabled)
    setTime(savedTime)
  }, [savedEnabled, savedTime])

  const dirty = !!saved && (enabled !== saved.enabled || time !== saved.time)
  const rows = backups.data ?? []

  return (
    <div className="space-y-6 animate-fadeIn">
      <PageHeader
        title="Respaldos"
        subtitle="Copias de seguridad de toda la base de datos."
        actions={
          <Button onClick={() => create.mutate()} loading={create.isPending}
            leftIcon={<DatabaseBackup className="w-4 h-4" />}>
            Generar backup
          </Button>
        }
      />

      {create.isError && (
        <ErrorBox title="El respaldo no se generó"
          detail={backupErrorMessage(create.error as never, 'No se pudo conectar con el servidor')} />
      )}
      {restore.isError && (
        <ErrorBox title="No se restauró la base de datos"
          detail={backupErrorMessage(restore.error as never, 'No se pudo conectar con el servidor')} />
      )}
      {saved?.lastError && (
        <ErrorBox
          title={`Falló el respaldo automático${saved.lastErrorAt ? ` del ${formatDateTime(saved.lastErrorAt)}` : ''}`}
          detail={saved.lastError} />
      )}

      <form onSubmit={e => { e.preventDefault(); save.mutate({ enabled, time }) }}>
        <FormSection title="Respaldo automático"
          description="Se genera solo, una vez al día. El sistema debe estar encendido; si a esa hora está apagado, se genera al encenderlo ese día.">
          <label className="flex items-center gap-3 text-sm font-medium text-[var(--text-primary)] cursor-pointer">
            <input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)]" />
            Generar un respaldo todos los días
          </label>
          <Field label="Hora (formato de 24 horas)"
            hint={time
              ? `${time} son las ${to12Hours(time)} Elige una hora sin ventas, por ejemplo de madrugada o al cerrar.`
              : 'Elige la hora del respaldo.'}>
            <input type="time" aria-label="Hora del respaldo" required value={time} disabled={!enabled}
              onChange={e => setTime(e.target.value)} className="field-input" />
          </Field>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" variant="secondary" disabled={!dirty || !time} loading={save.isPending}
              leftIcon={<Save className="w-4 h-4" />}>
              Guardar programación
            </Button>
          </div>
        </FormSection>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {COLUMNS.map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {backups.isLoading ? (
                <tr><td colSpan={COLUMNS.length} className="px-4 py-12 text-center text-[var(--text-muted)]">Cargando respaldos...</td></tr>
              ) : backups.isError ? (
                <tr><td colSpan={COLUMNS.length} className="px-4 py-12 text-center text-[var(--danger)]">No se pudo cargar la lista de respaldos.</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={COLUMNS.length} className="px-4 py-12 text-center text-[var(--text-muted)]">Todavía no hay respaldos. Genera el primero.</td></tr>
              ) : rows.map(b => (
                <tr key={b.fileName} className="hover:bg-[var(--bg-subtle)] transition-colors">
                  <td className="px-4 py-3 text-sm text-[var(--text-primary)] whitespace-nowrap">{formatDateTime(b.createdAt)}</td>
                  <td className="px-4 py-3 text-xs font-mono text-[var(--text-muted)]">{b.fileName}</td>
                  <td className="px-4 py-3 text-sm text-[var(--text-muted)] whitespace-nowrap">{formatSize(b.sizeBytes)}</td>
                  <td className="px-4 py-3 text-sm text-[var(--text-muted)]">{b.createdBy}</td>
                  <td className="px-4 py-3">
                    <span className={`badge whitespace-nowrap ${TYPES[b.type].badge}`}>{TYPES[b.type].label}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Button variant="secondary" size="sm" leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                      disabled={restore.isPending}
                      loading={restore.isPending && restore.variables === b.fileName}
                      onClick={() => handleRestore(b)}>
                      Restaurar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
