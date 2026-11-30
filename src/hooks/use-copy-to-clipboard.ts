import { useCallback } from 'react'
import { copyText } from '../features/clipboard/copy-text'
import { useWorkspace } from '../stores/workspace.store'

export function useCopyToClipboard() {
  const notify = useWorkspace((state) => state.notify)

  const copy = useCallback(
    async (value: string, successMessage = 'Copiado al portapapeles') => {
      const copied = await copyText(value)
      notify(copied ? successMessage : 'No se pudo copiar al portapapeles', copied ? 'success' : 'error')
      return copied
    },
    [notify],
  )

  return { copy }
}
