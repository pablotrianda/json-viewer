import { useCallback, useEffect, useState } from 'react'
import { ChevronsDownUp, ChevronsUpDown, Copy, ListTree } from 'lucide-react'
import { applyJqFilter, type JqFilterResult } from '../../features/jq-filter/filter-json'
import { useCopyToClipboard } from '../../hooks/use-copy-to-clipboard'
import { useTab } from '../../hooks/use-active-tab'
import { useWorkspace } from '../../stores/workspace.store'
import { cn } from '../../utils/cn'
import { getAtPath, isJsonContainer, serializeValue } from '../../utils/json-value'
import { formatPath, pathToId } from '../../utils/json-path'
import { EXPAND_ALL_LIMIT, allContainerIds, defaultExpandedIds } from '../../utils/tree-expansion'
import type { JsonPath, JsonValue } from '../../types/json'
import { EmptyState } from '../common/EmptyState'
import { ErrorCard } from '../common/ErrorCard'
import { IconButton } from '../common/IconButton'
import { JsonTree } from './JsonTree'

interface TreePanelProps {
  onLoadExample: () => void
  tabId?: string
  className?: string
}

const FILTER_DELAY_MS = 250

export function TreePanel({ onLoadExample, tabId, className }: TreePanelProps) {
  const tab = useTab(tabId)
  const parseResult = tab.document
  const isProcessing = useWorkspace((state) => state.processingTabs.includes(tab.id))
  const selectedPath = tab.selectedPath
  const jqEnabled = useWorkspace((state) => state.settings.jqFilter)
  const select = useWorkspace((state) => state.select)
  const notify = useWorkspace((state) => state.notify)
  const { copy } = useCopyToClipboard()

  const value = parseResult.status === 'valid' ? parseResult.value : undefined

  const [expanded, setExpanded] = useState<Set<string>>(() =>
    value === undefined ? new Set<string>() : defaultExpandedIds(value),
  )
  const [filterText, setFilterText] = useState('')
  const [filterResult, setFilterResult] = useState<JqFilterResult>({ status: 'idle' })
  const [filterExpanded, setFilterExpanded] = useState<Set<string>>(new Set())
  const [filterSelected, setFilterSelected] = useState<JsonPath | null>(null)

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

  const filterActive = jqEnabled && value !== undefined && filterText.trim() !== ''
  const filteredValue = filterResult.status === 'ok' ? filterResult.value : undefined

  useEffect(() => {
    if (!jqEnabled || value === undefined || filterText.trim() === '') {
      setFilterResult({ status: 'idle' })
      return
    }

    let cancelled = false
    const timer = window.setTimeout(() => {
      void applyJqFilter(value, filterText).then((result) => {
        if (cancelled) return
        setFilterResult(result)
        setFilterSelected(null)
        setFilterExpanded(result.status === 'ok' ? defaultExpandedIds(result.value) : new Set())
      })
    }, FILTER_DELAY_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [jqEnabled, value, filterText])

  const toggle = useCallback((id: string) => {
    setExpanded((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const toggleFilter = useCallback((id: string) => {
    setFilterExpanded((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const displayValue = filterActive ? filteredValue : value
  const displayExpanded = filterActive ? filterExpanded : expanded
  const displaySelected = filterActive ? filterSelected : selectedPath

  const collapseAll = useCallback(() => {
    if (filterActive) setFilterExpanded(new Set())
    else setExpanded(new Set())
  }, [filterActive])

  const expandAll = useCallback(() => {
    if (displayValue === undefined) return
    const { ids, truncated } = allContainerIds(displayValue)
    if (filterActive) setFilterExpanded(ids)
    else setExpanded(ids)
    if (truncated) {
      notify(
        `Expansión limitada a ${EXPAND_ALL_LIMIT.toLocaleString('es-AR')} nodos para mantener el rendimiento`,
        'info',
      )
    }
  }, [displayValue, filterActive, notify])

  const copyNode = useCallback(
    (node: JsonValue) => {
      void copy(serializeValue(node), isJsonContainer(node) ? 'Estructura copiada' : 'Valor copiado')
    },
    [copy],
  )

  const displaySelectedValue =
    displaySelected !== null && displayValue !== undefined ? getAtPath(displayValue, displaySelected) : undefined
  const pathLabel = displaySelected !== null && displaySelectedValue !== undefined ? formatPath(displaySelected) : null
  const selectedId = displaySelected === null ? null : pathToId(displaySelected)
  const filterError = filterActive && filterResult.status === 'invalid' ? filterResult.error : null
  const filterEmpty = filterActive && filterResult.status === 'empty'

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

      {jqEnabled && value !== undefined && (
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-surface0 bg-crust/40 px-3">
          <label htmlFor={`jq-filter-${tab.id}`} className="shrink-0 font-mono text-[10px] tracking-wide text-mauve">
            jq
          </label>
          <input
            id={`jq-filter-${tab.id}`}
            value={filterText}
            onChange={(event) => setFilterText(event.target.value)}
            placeholder=".items[] | select(.active)"
            spellCheck={false}
            autoComplete="off"
            aria-label="Filtro jq"
            className="h-6 min-w-0 flex-1 rounded border border-surface1/70 bg-surface0 px-1.5 font-mono text-[11px] text-text placeholder:text-overlay0 focus-visible:ring-1 focus-visible:ring-mauve/60 focus-visible:outline-none"
          />
        </div>
      )}

      {filterError && (
        <p role="alert" className="border-b border-surface0 px-3 py-1 font-mono text-[10px] text-red">
          {filterError}
        </p>
      )}

      <div className="flex h-8 shrink-0 items-center gap-2 border-b border-surface0 bg-crust/40 px-3">
        <span className="shrink-0 font-mono text-[10px] tracking-wide text-overlay1 uppercase">
          {filterActive ? 'resultado' : 'ruta'}
        </span>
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
          {parseResult.status === 'valid' && filterEmpty && (
            <p className="px-3 py-3 font-mono text-[11px] text-overlay1">El filtro no devolvió resultados.</p>
          )}
          {parseResult.status === 'valid' && filterActive && displayValue === undefined && !filterError && !filterEmpty && (
            <p className="px-3 py-3 font-mono text-[11px] text-overlay1">Aplicando filtro…</p>
          )}
          {parseResult.status === 'valid' && displayValue !== undefined && !filterError && !filterEmpty && (
            <JsonTree
              value={displayValue}
              expanded={displayExpanded}
              selectedId={selectedId}
              onToggle={filterActive ? toggleFilter : toggle}
              onSelect={filterActive ? setFilterSelected : (path) => select(path, tab.id)}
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
