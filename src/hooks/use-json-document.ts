import { useEffect, useRef } from 'react'
import { EMPTY_DOCUMENT, parseJson } from '../features/json-parser/parse-json'
import { useWorkspace } from '../stores/workspace.store'

const PARSE_DELAY_MS = 150

/**
 * Parses every tab after a short debounce so typing stays responsive.
 * Both split panes need a fresh document, so parsing is not limited to the active tab.
 */
export function useJsonDocument(): void {
  const tabs = useWorkspace((state) => state.tabs)
  const setDocument = useWorkspace((state) => state.setDocument)
  const setProcessing = useWorkspace((state) => state.setProcessing)
  const parsedText = useRef(new Map<string, string>())

  useEffect(() => {
    const timers: number[] = []

    for (const tab of tabs) {
      if (tab.text.trim() === '') {
        parsedText.current.delete(tab.id)
        if (tab.document.status !== 'empty') setDocument(EMPTY_DOCUMENT, tab.id)
        setProcessing(tab.id, false)
        continue
      }

      if (parsedText.current.get(tab.id) === tab.text) continue

      setProcessing(tab.id, true)
      const timer = window.setTimeout(() => {
        parsedText.current.set(tab.id, tab.text)
        setDocument(parseJson(tab.text), tab.id)
        setProcessing(tab.id, false)
      }, PARSE_DELAY_MS)
      timers.push(timer)
    }

    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [tabs, setDocument, setProcessing])
}
