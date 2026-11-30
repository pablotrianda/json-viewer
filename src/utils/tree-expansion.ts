import type { JsonPath, JsonValue } from '../types/json'
import { isJsonContainer, jsonEntries } from './json-value'
import { pathToId } from './json-path'

export const EXPAND_ALL_LIMIT = 5000

export function defaultExpandedIds(root: JsonValue, maxDepth = 2): Set<string> {
  const ids = new Set<string>()

  const walk = (value: JsonValue, path: JsonPath): void => {
    if (!isJsonContainer(value) || path.length >= maxDepth) return
    ids.add(pathToId(path))
    for (const [key, child] of jsonEntries(value)) walk(child, [...path, key])
  }

  walk(root, [])
  return ids
}

export function allContainerIds(root: JsonValue, limit = EXPAND_ALL_LIMIT): { ids: Set<string>; truncated: boolean } {
  const ids = new Set<string>()
  const stack: Array<{ value: JsonValue; path: JsonPath }> = [{ value: root, path: [] }]

  while (stack.length > 0) {
    const item = stack.pop()
    if (!item) break
    if (!isJsonContainer(item.value)) continue

    if (ids.size >= limit) {
      return { ids, truncated: true }
    }

    ids.add(pathToId(item.path))
    for (const [key, child] of jsonEntries(item.value)) {
      stack.push({ value: child, path: [...item.path, key] })
    }
  }

  return { ids, truncated: false }
}
