import { useRef, useState } from 'react'
import { Columns2, FileJson, Plus, X } from 'lucide-react'
import { useWorkspace, type WorkspaceTab } from '../../stores/workspace.store'
import { cn } from '../../utils/cn'
import { IconButton } from '../common/IconButton'

function statusDot(tab: WorkspaceTab, isProcessing: boolean) {
  if (isProcessing) return { className: 'animate-pulse bg-yellow', label: 'Procesando' }
  if (tab.document.status === 'valid') return { className: 'bg-green', label: 'JSON válido' }
  if (tab.document.status === 'invalid') return { className: 'bg-red', label: 'JSON inválido' }
  return { className: 'bg-overlay0', label: 'Vacío' }
}

export function TabBar() {
  const tabs = useWorkspace((state) => state.tabs)
  const activeTabId = useWorkspace((state) => state.activeTabId)
  const splitTabId = useWorkspace((state) => state.splitTabId)
  const processingTabs = useWorkspace((state) => state.processingTabs)
  const createTab = useWorkspace((state) => state.createTab)
  const closeTab = useWorkspace((state) => state.closeTab)
  const activateTab = useWorkspace((state) => state.activateTab)
  const renameTab = useWorkspace((state) => state.renameTab)
  const toggleSplit = useWorkspace((state) => state.toggleSplit)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftName, setDraftName] = useState('')
  const cancelledRename = useRef(false)

  const startRename = (tab: WorkspaceTab) => {
    cancelledRename.current = false
    setEditingId(tab.id)
    setDraftName(tab.name)
  }

  const commitRename = () => {
    if (editingId === null) return
    if (!cancelledRename.current) renameTab(editingId, draftName)
    cancelledRename.current = false
    setEditingId(null)
  }

  const cancelRename = () => {
    cancelledRename.current = true
    setEditingId(null)
  }

  return (
    <div className="flex h-9 shrink-0 items-end gap-2 border-b border-surface0 bg-crust px-2">
      <div className="flex min-w-0 flex-1 items-end gap-1">
        <div
          role="tablist"
          aria-label="Documentos"
          className="flex min-w-0 items-end gap-1 overflow-x-auto pt-1"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId
            const dot = statusDot(tab, processingTabs.includes(tab.id))

            return (
              <div
                key={tab.id}
                className={cn(
                  'group flex h-8 max-w-[200px] min-w-[132px] shrink-0 items-center rounded-t-md border border-b-0 transition-colors',
                  isActive
                    ? 'border-surface0 bg-mantle'
                    : 'border-transparent hover:bg-surface0/40',
                )}
              >
                {editingId === tab.id ? (
                  <input
                    autoFocus
                    aria-label="Nombre de pestaña"
                    value={draftName}
                    maxLength={60}
                    onChange={(event) => setDraftName(event.target.value)}
                    onFocus={(event) => event.currentTarget.select()}
                    onBlur={commitRename}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        commitRename()
                      } else if (event.key === 'Escape') {
                        event.preventDefault()
                        cancelRename()
                      }
                    }}
                    className="mx-2 h-6 min-w-0 flex-1 rounded border border-surface1 bg-crust px-1.5 font-mono text-[11px] text-text outline-none focus:border-mauve"
                  />
                ) : (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    title={`${tab.name} — doble clic para renombrar`}
                    onClick={() => activateTab(tab.id)}
                    onDoubleClick={() => startRename(tab)}
                    className="flex h-full min-w-0 flex-1 items-center gap-2 px-2.5 text-left focus-visible:ring-1 focus-visible:ring-mauve/60 focus-visible:outline-none"
                  >
                    <FileJson
                      size={13}
                      className={isActive ? 'shrink-0 text-blue' : 'shrink-0 text-overlay1'}
                      aria-hidden="true"
                    />
                    <span className={cn('truncate text-xs', isActive ? 'text-text' : 'text-subtext')}>
                      {tab.name}
                    </span>
                  </button>
                )}

                <span
                  className={cn('mr-1 h-1.5 w-1.5 shrink-0 rounded-full', dot.className)}
                  title={dot.label}
                  aria-hidden="true"
                />

                <button
                  type="button"
                  onClick={() => closeTab(tab.id)}
                  aria-label={`Cerrar ${tab.name}`}
                  title="Cerrar pestaña"
                  className={cn(
                    'mr-1 grid h-5 w-5 shrink-0 place-items-center rounded text-overlay1 transition-colors hover:bg-surface1 hover:text-red focus-visible:ring-1 focus-visible:ring-mauve/60 focus-visible:outline-none',
                    isActive
                      ? 'opacity-100'
                      : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100',
                  )}
                >
                  <X size={12} />
                </button>
              </div>
            )
          })}
        </div>

        <IconButton label="Nueva pestaña" onClick={createTab} className="mb-0.5 shrink-0">
          <Plus size={15} />
        </IconButton>
      </div>

      <div className="mb-0.5 ml-auto flex shrink-0 items-center gap-1.5">
        <IconButton
          label={splitTabId ? 'Cerrar vista dividida' : 'Vista dividida'}
          aria-pressed={splitTabId !== null}
          onClick={toggleSplit}
          className={splitTabId ? 'text-mauve' : undefined}
        >
          <Columns2 size={15} />
        </IconButton>
        <p className="hidden items-center gap-1.5 text-[10px] text-overlay1 sm:flex">
          <kbd className="rounded border border-surface1 bg-surface0 px-1 py-0.5 font-mono text-[9px] text-subtext">
            Ctrl+Shift+F
          </kbd>
          formatear
        </p>
      </div>
    </div>
  )
}
