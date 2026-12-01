export function withJsonExtension(name: string): string {
  const trimmed = name.trim()
  if (trimmed === '') return 'documento.json'
  return /\.json$/i.test(trimmed) ? trimmed : `${trimmed}.json`
}

export function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Revoking in the same tick cancels the download in some browsers.
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
