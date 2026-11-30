import { useCallback, useEffect, useState } from 'react'
import { ChevronsDownUp, ChevronsUpDown, Copy, ListTree } from 'lucide-react'
import { useCopyToClipboard } from '../../hooks/use-copy-to-clipboard'
import { useTab } from '../../hooks/use-active-tab'
import { useWorkspace } from '../../stores/workspace.store'
import { cn } from '../../utils/cn'
import { getAtPath, isJsonContainer, serializeValue } from '../../utils/json-value'
import { formatPath, pathToId } from '../../utils/json-path'
import { EXPAND_ALL_LIMIT, allContainerIds, defaultExpandedIds } from '../../utils/tree-expansion'
import type { JsonValue } from '../../types/json'
import { EmptyState } from '../common/EmptyState'
import { ErrorCard } from '../common/ErrorCard'
import { IconButton } from '../common/IconButton'
import { JsonTree } from './JsonTree'

interface TreePanelProps {
  onLoadExample: () => void
  tabId?: string
  className?: string
}

export function TreePanel({ onLoadExample, tabId, className }: TreePanelProps) {
  const tab = useTab(tabId)
  const parseResult = tab.document
  const isProcessing = useWorkspace((state) => state.processingTabs.includes(tab.id))
  const selectedPath = tab.selectedPath
  const select = useWorkspace((state) => state.select)
  const notify = useWorkspace((state) => state.notify)
  const { copy } = useCopyToClipboard()

  const value = parseResult.status === 'valid' ? parseResult.value : undefined

  const [expanded, setExpanded] = useState<Set<string>>(() =>
    value === undefined ? new Set<string>() : defaultExpandedIds(value),
  )

  useEffect(() => {
    if (value === undefined) return
    setExpanded((previous) => {
      const defaults = defaultExpandedIds(value)
      const next = new Set(previous)
      let changed = false
      for (const id of defaults) {
        if (!next.has(id)) {
          next.add(id)
          changed = true
        }
      }
      return changed ? next : previous
    })
  }, [value])

  useEffect(() => {
    if (selectedPath !== null && value !== undefined && getAtPath(value, selectedPath) === undefined) {
      select(null, tab.id)
    }
  }, [selectedPath, value, select, tab.id])

  const toggle = useCallback((id: string) => {
    setExpanded((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const collapseAll = useCallback(() => setExpanded(new Set<string>()), [])

  const expandAll = useCallback(() => {
    if (value === undefined) return
    const { ids, truncated } = allContainerIds(value)
    setExpanded(ids)
    if (truncated) {
      notify(
        `Expansión limitada a ${EXPAND_ALL_LIMIT.toLocaleString('es-AR')} nodos para mantener el rendimiento`,
        'info',
      )
    }
  }, [value, notify])

  const copyNode = useCallback(
    (node: JsonValue) => {
      void copy(serializeValue(node), isJsonContainer(node) ? 'Estructura copiada' : 'Valor copiado')
    },
    [copy],
  )

  const selectedValue = selectedPath !== null && value !== undefined ? getAtPath(value, selectedPath) : undefined
  const pathLabel = selectedPath !== null && selectedValue !== undefined ? formatPath(selectedPath) : null
  const selectedId = selectedPath === null ? null : pathToId(selectedPath)

  return (
    <section
      aria-label="Visualizador de árbol JSON"
      className={cn('flex min-h-0 flex-col bg-mantle', className ?? 'h-[68vh] lg:h-full')}
    >
      <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-surface0 px-2">
        <span className="mr-auto flex items-center gap-1.5 pl-1 text-xs font-medium text-subtext">
          <ListTree size={14} aria-hidden="true" />
          Árbol
        </span>

        {value !== undefined && (
          <>
            <IconButton label="Expandir todo" onClick={expandAll}>
              <ChevronsUpDown size={14} />
            </IconButton>
            <IconButton label="Contraer todo" onClick={collapseAll}>
              <ChevronsDownUp size={14} />
            </IconButton>
          </>
        )}
      </div>

      <div className="flex h-8 shrink-0 items-center gap-2 border-b border-surface0 bg-crust/40 px-3">
        <span className="shrink-0 font-mono text-[10px] tracking-wide text-overlay1 uppercase">ruta</span>
        <code
          title={pathLabel ?? undefined}
          className="min-w-0 flex-1 overflow-x-auto font-mono text-[11px] whitespace-nowrap text-subtext"
        >
          {pathLabel ?? 'Selecciona un nodo'}
        </code>
        {pathLabel && (
          <IconButton label="Copiar ruta" className="h-6 w-6" onClick={() => void copy(pathLabel, 'Ruta copiada')}>
            <Copy size={12} />
          </IconButton>
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        <div className="h-full overflow-auto">
          {parseResult.status === 'empty' && <EmptyState onLoadExample={onLoadExample} />}
          {parseResult.status === 'invalid' && <ErrorCard error={parseResult.error} />}
          {parseResult.status === 'valid' && (
            <JsonTree
              value={parseResult.value}
              expanded={expanded}
              selectedId={selectedId}
              onToggle={toggle}
              onSelect={(path) => select(path, tab.id)}
              onCopy={copyNode}
            />
          )}
        </div>

        {isProcessing && (
          <span className="pointer-events-none absolute top-2 right-3 z-10 flex items-center gap-1.5 rounded-full border border-surface1 bg-surface0/90 px-2 py-1 text-[10px] font-medium text-yellow backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-yellow" aria-hidden="true" />
            Procesando…
          </span>
        )}
      </div>
    </section>
  )
}
