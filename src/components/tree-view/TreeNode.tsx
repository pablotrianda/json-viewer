import { useMemo } from 'react'
import { ChevronRight, Copy } from 'lucide-react'
import type { JsonPath, JsonType, JsonValue } from '../../types/json'
import { cn } from '../../utils/cn'
import { pathToId } from '../../utils/json-path'
import {
  JSON_TYPE_LABEL,
  childCountLabel,
  compactPreview,
  isJsonContainer,
  jsonEntries,
  jsonType,
} from '../../utils/json-value'

// shortcut: renders at most 1000 children per container; upgrade to virtualization for huge arrays.
const MAX_RENDERED_CHILDREN = 1000

const TYPE_CLASS: Record<JsonType, string> = {
  string: 'text-green',
  number: 'text-peach',
  boolean: 'text-mauve',
  null: 'text-red',
  object: 'text-overlay2',
  array: 'text-overlay2',
}

interface TreeNodeProps {
  name: string | number | null
  value: JsonValue
  path: JsonPath
  depth: number
  expanded: ReadonlySet<string>
  selectedId: string | null
  onToggle: (id: string) => void
  onSelect: (path: JsonPath) => void
  onCopy: (value: JsonValue) => void
}

export function TreeNode({
  name,
  value,
  path,
  depth,
  expanded,
  selectedId,
  onToggle,
  onSelect,
  onCopy,
}: TreeNodeProps) {
  const id = pathToId(path)
  const type = jsonType(value)
  const isContainer = isJsonContainer(value)
  const isOpen = isContainer && expanded.has(id)
  const isSelected = selectedId === id
  const entries = useMemo(() => (isContainer ? jsonEntries(value) : []), [isContainer, value])

  const accessibleName = name === null ? 'raíz' : String(name)
  const copyLabel = isContainer ? 'Copiar estructura' : 'Copiar valor'
  // shortcut: indentation is capped at depth 20 to keep deep trees usable on small screens.
  const indent = 6 + Math.min(depth, 20) * 14

  return (
    <>
      <div
        role="treeitem"
        aria-level={depth + 1}
        aria-expanded={isContainer ? isOpen : undefined}
        aria-selected={isSelected}
        tabIndex={0}
        onClick={() => onSelect(path)}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return

          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onSelect(path)
          } else if (event.key === 'ArrowRight' && isContainer && !isOpen) {
            event.preventDefault()
            onToggle(id)
          } else if (event.key === 'ArrowLeft' && isContainer && isOpen) {
            event.preventDefault()
            onToggle(id)
          }
        }}
        style={{ paddingLeft: indent }}
        className={cn(
          'group flex min-h-7 w-full cursor-pointer items-center gap-1 rounded pr-1.5 text-[13px] leading-6 outline-none transition-colors focus-visible:ring-1 focus-visible:ring-mauve/60',
          isSelected ? 'bg-surface0/80' : 'hover:bg-surface0/40',
        )}
      >
        {isContainer ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`${isOpen ? 'Contraer' : 'Expandir'} ${accessibleName}`}
            onClick={(event) => {
              event.stopPropagation()
              onToggle(id)
            }}
            className="grid h-5 w-5 shrink-0 place-items-center rounded text-overlay1 transition-colors hover:text-text"
          >
            <ChevronRight size={13} className={cn('transition-transform', isOpen && 'rotate-90')} />
          </button>
        ) : (
          <span className="h-5 w-5 shrink-0" aria-hidden="true" />
        )}

        {name === null ? (
          <span className="shrink-0 font-mono text-overlay1">$</span>
        ) : (
          <span className="shrink-0 font-mono text-blue">{String(name)}</span>
        )}

        {name !== null && <span className="shrink-0 font-mono text-overlay2">:</span>}

        {isContainer ? (
          <>
            <span className="shrink-0 font-mono text-overlay2">{type === 'array' ? '[' : '{'}</span>
            <span className="ml-0.5 shrink-0 rounded bg-surface0 px-1.5 py-px text-[10px] font-medium text-subtext">
              {childCountLabel(value)}
            </span>
            {!isOpen && <span className="shrink-0 font-mono text-overlay1">…{type === 'array' ? ']' : '}'}</span>}
          </>
        ) : (
          <span
            data-type={type}
            title={typeof value === 'string' ? value : undefined}
            className={cn('max-w-[70ch] min-w-0 truncate font-mono', TYPE_CLASS[type])}
          >
            {compactPreview(value)}
          </span>
        )}

        <span
          className={cn(
            'ml-auto flex shrink-0 items-center gap-1 pl-2 transition-opacity',
            isSelected ? 'opacity-100' : 'opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
          )}
        >
          <span className="hidden rounded px-1 font-mono text-[9px] tracking-wide text-overlay0 uppercase sm:inline">
            {JSON_TYPE_LABEL[type]}
          </span>
          <button
            type="button"
            aria-label={`${copyLabel} ${accessibleName}`}
            title={copyLabel}
            onClick={(event) => {
              event.stopPropagation()
              onCopy(value)
            }}
            className="grid h-6 w-6 place-items-center rounded text-overlay1 transition-colors hover:bg-surface1 hover:text-text focus-visible:ring-1 focus-visible:ring-mauve/60 focus-visible:outline-none"
          >
            <Copy size={12} />
          </button>
        </span>
      </div>

      {isOpen && (
        <div role="group">
          {entries.slice(0, MAX_RENDERED_CHILDREN).map(([key, child]) => (
            <TreeNode
              key={String(key)}
              name={key}
              value={child}
              path={[...path, key]}
              depth={depth + 1}
              expanded={expanded}
              selectedId={selectedId}
              onToggle={onToggle}
              onSelect={onSelect}
              onCopy={onCopy}
            />
          ))}
          {entries.length > MAX_RENDERED_CHILDREN && (
            <p
              style={{ paddingLeft: 6 + Math.min(depth + 1, 20) * 14 }}
              className="py-1 font-mono text-[11px] text-overlay1"
            >
              … {entries.length - MAX_RENDERED_CHILDREN} más (vista limitada)
            </p>
          )}
        </div>
      )}
    </>
  )
}
