import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '../common/Button'

interface SaveDialogProps {
  initialName: string
  onSave: (name: string) => void
  onDownload: (name: string) => void
  onClose: () => void
}

export function SaveDialog({ initialName, onSave, onDownload, onClose }: SaveDialogProps) {
  const [name, setName] = useState(initialName)
  const inputRef = useRef<HTMLInputElement>(null)
  const trimmed = name.trim()

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-crust/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-title"
        onSubmit={(event) => {
          event.preventDefault()
          if (trimmed !== '') onSave(trimmed)
        }}
        className="w-full max-w-sm rounded-lg border border-surface0 bg-mantle p-4 shadow-xl"
      >
        <h2 id="save-title" className="text-sm font-semibold text-text">
          Guardar archivo
        </h2>
        <p className="mt-1 text-xs text-overlay1">
          Se guarda en este navegador, o se descarga a tu equipo, con el nombre que elijas.
        </p>

        <input
          ref={inputRef}
          aria-label="Nombre del archivo"
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          className="mt-3 h-8 w-full rounded border border-surface1 bg-crust px-2 font-mono text-xs text-text outline-none focus:border-mauve"
        />

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button
            variant="subtle"
            icon={<Download size={14} />}
            onClick={() => onDownload(trimmed)}
            disabled={trimmed === ''}
          >
            Descargar
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={trimmed === ''}>
              Guardar
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
