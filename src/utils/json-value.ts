import type { JsonObject, JsonPath, JsonType, JsonValue } from '../types/json'

export function isJsonContainer(value: JsonValue): value is JsonValue[] | JsonObject {
  return typeof value === 'object' && value !== null
}

export function jsonType(value: JsonValue): JsonType {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value as 'object' | 'string' | 'number' | 'boolean'
}

export const JSON_TYPE_LABEL: Record<JsonType, string> = {
  object: 'objeto',
  array: 'array',
  string: 'texto',
  number: 'número',
  boolean: 'booleano',
  null: 'null',
}

export function jsonEntries(value: JsonValue): Array<[string | number, JsonValue]> {
  if (Array.isArray(value)) return value.map((item, index) => [index, item])
  if (isJsonContainer(value)) return Object.entries(value)
  return []
}

export function getAtPath(root: JsonValue, path: JsonPath): JsonValue | undefined {
  let current: JsonValue = root

  for (const segment of path) {
    if (Array.isArray(current)) {
      if (typeof segment !== 'number' || !Number.isInteger(segment) || segment < 0 || segment >= current.length) {
        return undefined
      }
      const next: JsonValue | undefined = current[segment]
      if (next === undefined) return undefined
      current = next
    } else if (isJsonContainer(current)) {
      if (typeof segment !== 'string' || !Object.hasOwn(current, segment)) return undefined
      current = current[segment] as JsonValue
    } else {
      return undefined
    }
  }

  return current
}

export function serializeValue(value: JsonValue): string {
  if (typeof value === 'string') return value
  if (value === null) return 'null'
  if (typeof value === 'object') return JSON.stringify(value, null, 2)
  return String(value)
}

export function compactPreview(value: JsonValue, maxLength = 80): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return '[…]'
  if (typeof value === 'object') return '{…}'
  if (typeof value === 'string') {
    const text = value.length > maxLength ? `${value.slice(0, maxLength)}…` : value
    return JSON.stringify(text)
  }
  return String(value)
}

export function childCountLabel(value: JsonValue): string | null {
  if (Array.isArray(value)) {
    const count = value.length
    return `${count} elemento${count === 1 ? '' : 's'}`
  }
  if (isJsonContainer(value)) {
    const count = Object.keys(value).length
    return `${count} clave${count === 1 ? '' : 's'}`
  }
  return null
}
