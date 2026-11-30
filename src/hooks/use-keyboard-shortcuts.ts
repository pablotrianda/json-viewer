import { useEffect, useRef } from 'react'

interface ShortcutHandlers {
  format: () => void
  clear: () => void
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers): void {
  const handlersRef = useRef(handlers)

  useEffect(() => {
    handlersRef.current = handlers
  })

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (!(event.metaKey || event.ctrlKey) || !event.shiftKey) return

      const key = event.key.toLowerCase()
      if (key === 'f') {
        event.preventDefault()
        handlersRef.current.format()
      } else if (key === 'l') {
        event.preventDefault()
        handlersRef.current.clear()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
