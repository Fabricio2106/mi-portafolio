// PDF mínimo de una página, escrito a mano: la demostración no tiene servidor que genere las boletas y los reportes.
// Solo texto (sin tildes: usa la fuente estándar Helvetica).
const limpiar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\x20-\x7e]/g, '?')
    .replace(/[\\()]/g, (c) => `\\${c}`)

export function pdfSimple(titulo: string, lineas: string[]): Blob {
  const visibles = lineas.slice(0, 48)
  const contenido = [
    'BT',
    '/F1 15 Tf',
    '50 790 Td',
    `(${limpiar(titulo)}) Tj`,
    '/F1 10 Tf',
    '0 -26 Td',
    '13 TL',
    ...visibles.map((l) => `(${limpiar(l)}) Tj T*`),
    lineas.length > visibles.length ? `(... y ${lineas.length - visibles.length} lineas mas) Tj` : '',
    'ET',
  ].join('\n')
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`,
  ]
  let pdf = '%PDF-1.4\n'
  const posiciones: number[] = []
  objetos.forEach((o, i) => {
    posiciones.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`
  for (const p of posiciones) pdf += `${String(p).padStart(10, '0')} 00000 n \n`
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  return new Blob([pdf], { type: 'application/pdf' })
}
