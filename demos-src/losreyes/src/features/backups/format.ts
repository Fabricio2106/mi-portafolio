// Textos legibles para la pantalla de respaldos

// Tamaño de un archivo
export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// "14:30" -> "2:30 p. m." (el campo de hora trabaja en formato de 24 horas)
export function to12Hours(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return ''
  const suffix = hours < 12 ? 'a. m.' : 'p. m.'
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${suffix}`
}
