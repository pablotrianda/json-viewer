import { parser } from '@lezer/json'
import type { JsonValue } from '../../types/json'

export interface JsonError {
  message: string
  position?: number
  line?: number
  column?: number
}

export type ParseResult =
  | { status: 'empty' }
  | { status: 'valid'; value: JsonValue }
  | { status: 'invalid'; error: JsonError }

export const EMPTY_DOCUMENT: ParseResult = { status: 'empty' }

const POSITION_PATTERN = /at position (\d+)/
const POSITION_SUFFIX = / in JSON at position \d+(?: \(line \d+ column \d+\))?/
const CHROME_SNIPPET_SUFFIX = /,\s*"[\s\S]*"\s+is not valid JSON$/
const INVALID_SUFFIX = /\s+is not valid JSON$/

export function parseJson(source: string): ParseResult {
  if (source.trim() === '') return EMPTY_DOCUMENT

  try {
    const value: unknown = JSON.parse(source)
    return { status: 'valid', value: value as JsonValue }
  } catch (error) {
    return { status: 'invalid', error: describeError(source, error) }
  }
}

function describeError(source: string, error: unknown): JsonError {
  const raw = error instanceof Error ? error.message : 'JSON inválido'
  const match = POSITION_PATTERN.exec(raw)
  const position = match?.[1] === undefined ? findSyntaxErrorPosition(source) : Number(match[1])
  const message =
    raw
      .replace(POSITION_SUFFIX, '')
      .replace(CHROME_SNIPPET_SUFFIX, '')
      .replace(INVALID_SUFFIX, '')
      .trim() || 'JSON inválido'

  if (position === undefined) return { message }

  const before = source.slice(0, position)
  const line = before.split('\n').length
  const column = position - before.lastIndexOf('\n')

  return { message, position, line, column }
}

/**
 * Modern V8 no longer reports a position for some errors, so the error-tolerant
 * JSON parser already bundled with CodeMirror provides an approximate location.
 */
function findSyntaxErrorPosition(source: string): number | undefined {
  const cursor = parser.parse(source).cursor()

  do {
    if (cursor.type.isError) return cursor.from
  } while (cursor.next())

  return undefined
}
