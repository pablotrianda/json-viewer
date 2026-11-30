import { useCallback } from 'react'
import { formatJson } from '../features/json-format/format-json'
import { EXAMPLE_JSON } from '../features/json-example/example-json'
import { useTab } from './use-active-tab'
import { useWorkspace } from '../stores/workspace.store'
import { useCopyToClipboard } from './use-copy-to-clipboard'

export interface JsonActions {
  format: () => void
  copyAll: () => void
  clear: () => void
  loadExample: () => void
}

export function useJsonActions(tabId?: string): JsonActions {
  const tab = useTab(tabId)
  const text = tab.text
  const setText = useWorkspace((state) => state.setText)
  const reset = useWorkspace((state) => state.reset)
  const notify = useWorkspace((state) => state.notify)
  const { copy } = useCopyToClipboard()

  const format = useCallback(() => {
    const result = formatJson(text)

    if (!result.ok) {
      const location =
        result.error.line === undefined ? '' : ` (línea ${result.error.line}, columna ${result.error.column})`
      notify(`${result.error.message}${location}`, 'error')
      return
    }

    setText(result.text, tab.id)
    notify('JSON formateado con indentación de 2 espacios', 'success')
  }, [text, tab.id, setText, notify])

  const copyAll = useCallback(() => {
    if (text.trim() === '') {
      notify('No hay contenido para copiar', 'info')
      return
    }
    void copy(text, 'JSON copiado al portapapeles')
  }, [text, copy, notify])

  const clear = useCallback(() => {
    if (text === '') return
    reset(tab.id)
    notify('Editor limpiado', 'info')
  }, [text, tab.id, reset, notify])

  const loadExample = useCallback(() => {
    setText(EXAMPLE_JSON, tab.id)
    notify('Ejemplo cargado', 'success')
  }, [tab.id, setText, notify])

  return { format, copyAll, clear, loadExample }
}
