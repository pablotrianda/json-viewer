import { Settings } from 'lucide-react'
import { useWorkspace } from '../../stores/workspace.store'
import { IconButton } from '../common/IconButton'
import { Logo } from '../common/Logo'

export function Header() {
  const notify = useWorkspace((state) => state.notify)

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-surface0 bg-mantle px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <Logo />
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold tracking-tight text-text">JSON Viewer</h1>
          <p className="hidden truncate font-mono text-[10px] text-overlay1 sm:block">json.ptrianda.com</p>
        </div>
      </div>

      <IconButton
        label="Configuración"
        onClick={() => notify('La configuración estará disponible próximamente', 'info')}
      >
        <Settings size={16} />
      </IconButton>
    </header>
  )
}
