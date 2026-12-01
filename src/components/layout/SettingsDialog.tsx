import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useWorkspace } from '../../stores/workspace.store'
import { IconButton } from '../common/IconButton'

interface SettingsDialogProps {
  onClose: () => void
}

interface SettingRowProps {
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function SettingRow({ label, description, checked, onChange }: SettingRowProps) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2 transition-colors hover:bg-surface0/50">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--ctp-mauve)]"
      />
      <span className="min-w-0">
        <span className="block text-sm text-text">{label}</span>
        <span className="block text-xs leading-relaxed text-overlay1">{description}</span>
      </span>
    </label>
  )
}

export function SettingsDialog({ onClose }: SettingsDialogProps) {
  const settings = useWorkspace((state) => state.settings)
  const updateSettings = useWorkspace((state) => state.updateSettings)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    dialogRef.current?.focus()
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
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        tabIndex={-1}
        className="w-full max-w-sm rounded-lg border border-surface0 bg-mantle p-3 shadow-xl outline-none"
      >
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 id="settings-title" className="text-sm font-semibold text-text">
            Configuración
          </h2>
          <IconButton label="Cerrar configuración" onClick={onClose}>
            <X size={14} />
          </IconButton>
        </div>

        <div className="space-y-1">
          <SettingRow
            label="Modo vi"
            description="Atajos de Vim en el editor: h, j, k, l, dd, ciw."
            checked={settings.viMode}
            onChange={(viMode) => updateSettings({ viMode })}
          />
          <SettingRow
            label="Filtro jq"
            description="Barra en el árbol para filtrar con expresiones jq."
            checked={settings.jqFilter}
            onChange={(jqFilter) => updateSettings({ jqFilter })}
          />
        </div>
      </div>
    </div>
  )
}
