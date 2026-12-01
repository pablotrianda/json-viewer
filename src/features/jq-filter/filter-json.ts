import type { JsonValue } from '../../types/json'

export type JqFilterResult =
  | { status: 'idle' }
  | { status: 'ok'; value: JsonValue }
  | { status: 'empty' }
  | { status: 'invalid'; error: string }

type JqModule = typeof import('@elastic/micro-jq')

let jqModule: Promise<JqModule> | null = null

// The jq engine is a sizeable chunk nobody pays for unless the filter is enabled.
function loadJq(): Promise<JqModule> {
  jqModule ??= import('@elastic/micro-jq')
  return jqModule
}

export async function applyJqFilter(input: JsonValue, filter: string): Promise<JqFilterResult> {
  const script = filter.trim()
  if (script === '') return { status: 'idle' }

  try {
    const { checkScript, executeScript } = await loadJq()
    if (!checkScript(script)) return { status: 'invalid', error: 'Sintaxis jq inválida' }

    const result = executeScript(input, script)
    if (result === undefined) return { status: 'empty' }
    return { status: 'ok', value: result as JsonValue }
  } catch (error) {
    const message = error instanceof Error ? (error.message.split('\n')[0] ?? '') : ''
    return { status: 'invalid', error: message.slice(0, 160) || 'No se pudo aplicar el filtro' }
  }
}
