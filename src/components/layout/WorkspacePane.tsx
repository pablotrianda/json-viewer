import { useWorkspace } from '../../stores/workspace.store'
import { useJsonActions } from '../../hooks/use-json-actions'
import { cn } from '../../utils/cn'
import { EditorPanel } from '../editor/EditorPanel'
import { TreePanel } from '../tree-view/TreePanel'

interface WorkspacePaneProps {
  tabId: string
  pane: 'primary' | 'split'
  className?: string
}

export function WorkspacePane({ tabId, pane, className }: WorkspacePaneProps) {
  const tabs = useWorkspace((state) => state.tabs)
  const activateTab = useWorkspace((state) => state.activateTab)
  const setSplitTab = useWorkspace((state) => state.setSplitTab)
  const actions = useJsonActions(tabId)
  const label = pane === 'primary' ? 'Panel izquierdo' : 'Panel derecho'

  return (
    <div className={cn('min-h-0 flex-col bg-mantle lg:h-full lg:flex', className ?? 'flex')}>
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-surface0 bg-crust/60 px-2">
        <span className="hidden shrink-0 text-[10px] font-medium tracking-wide text-overlay1 uppercase sm:inline">
          {label}
        </span>
        <select
          aria-label={`Archivo del ${label.toLowerCase()}`}
          value={tabId}
          onChange={(event) =>
            pane === 'primary' ? activateTab(event.target.value) : setSplitTab(event.target.value)
          }
          className="h-6 min-w-0 flex-1 rounded border border-surface1/70 bg-surface0 px-1.5 font-mono text-[11px] text-text focus-visible:ring-1 focus-visible:ring-mauve/60 focus-visible:outline-none"
        >
          {tabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.name}
            </option>
          ))}
        </select>
      </div>

      <EditorPanel actions={actions} tabId={tabId} className="h-[68vh] lg:h-auto lg:flex-1" />
      <TreePanel
        tabId={tabId}
        onLoadExample={actions.loadExample}
        className="h-[68vh] border-t border-surface0 lg:h-auto lg:flex-1"
      />
    </div>
  )
}
