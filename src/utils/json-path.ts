import type { JsonPath } from '../types/json'

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/

export function pathToId(path: JsonPath): string {
  return JSON.stringify(path)
}

export function formatPath(path: JsonPath): string {
  let result = '$'

  for (const segment of path) {
    if (typeof segment === 'number') {
      result += `[${segment}]`
    } else if (IDENTIFIER.test(segment)) {
      result += `.${segment}`
    } else {
      result += `[${JSON.stringify(segment)}]`
    }
  }

  return result
}
