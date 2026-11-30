import type { JsonPath, JsonValue } from '../../types/json'
import { TreeNode } from './TreeNode'

interface JsonTreeProps {
  value: JsonValue
  expanded: ReadonlySet<string>
  selectedId: string | null
  onToggle: (id: string) => void
  onSelect: (path: JsonPath) => void
  onCopy: (value: JsonValue) => void
}

export function JsonTree({ value, expanded, selectedId, onToggle, onSelect, onCopy }: JsonTreeProps) {
  return (
    <div role="tree" aria-label="Estructura JSON" className="w-max min-w-full py-1.5 pr-3">
      <TreeNode
        name={null}
        value={value}
        path={[]}
        depth={0}
        expanded={expanded}
        selectedId={selectedId}
        onToggle={onToggle}
        onSelect={onSelect}
        onCopy={onCopy}
      />
    </div>
  )
}
