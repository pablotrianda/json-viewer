import type { JsonValue } from '../../types/json'
import { parseJson, type JsonError } from '../json-parser/parse-json'

export type FormatResult =
  | { ok: true; text: string; value: JsonValue }
  | { ok: false; error: JsonError }

export const FORMAT_INDENT = 2

export function formatJson(source: string): FormatResult {
  const parsed = parseJson(source)

  if (parsed.status === 'empty') {
    return { ok: false, error: { message: 'No hay contenido para formatear.' } }
  }

  if (parsed.status === 'invalid') {
    return { ok: false, error: parsed.error }
  }

  return {
    ok: true,
    text: JSON.stringify(parsed.value, null, FORMAT_INDENT),
    value: parsed.value,
  }
}
