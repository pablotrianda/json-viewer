import { Copy, FileCode2, Save, Sparkles, Trash2, Wand2 } from 'lucide-react'
import type { JsonActions } from '../../hooks/use-json-actions'
import { Button } from '../common/Button'

interface EditorToolbarProps {
  actions: JsonActions
  onSave: () => void
}

export function EditorToolbar({ actions, onSave }: EditorToolbarProps) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-1.5 overflow-x-auto border-b border-surface0 px-2">
      <span className="mr-auto flex shrink-0 items-center gap-1.5 pl-1 text-xs font-medium text-subtext">
        <FileCode2 size={14} aria-hidden="true" />
        Editor
      </span>

      <Button variant="ghost" icon={<Sparkles size={14} />} onClick={actions.loadExample} aria-label="Cargar ejemplo" title="Cargar ejemplo">
        <span className="hidden sm:inline">Ejemplo</span>
      </Button>
      <Button
        variant="subtle"
        icon={<Wand2 size={14} />}
        onClick={actions.format}
        title="Formatear (Ctrl+Shift+F)"
      >
        Formatear
      </Button>
      <Button variant="ghost" icon={<Copy size={14} />} onClick={actions.copyAll} aria-label="Copiar JSON" title="Copiar JSON">
        <span className="hidden sm:inline">Copiar</span>
      </Button>
      <Button
        variant="ghost"
        icon={<Save size={14} />}
        onClick={onSave}
        aria-label="Guardar archivo"
        title="Guardar archivo en el navegador"
      >
        <span className="hidden sm:inline">Guardar</span>
      </Button>
      <Button variant="danger" icon={<Trash2 size={14} />} onClick={actions.clear} aria-label="Limpiar editor" title="Limpiar editor">
        <span className="hidden sm:inline">Limpiar</span>
      </Button>
    </div>
  )
}
