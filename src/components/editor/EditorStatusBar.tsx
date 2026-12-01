import { useMemo } from 'react'
import type { ParseResult } from '../../features/json-parser/parse-json'
import { cn } from '../../utils/cn'

interface EditorStatusBarProps {
  document: ParseResult
  isProcessing: boolean
  text: string
  viMode?: boolean
}

type StatusKey = 'valid' | 'invalid' | 'empty' | 'processing'

const STATUS: Record<StatusKey, { label: string; dot: string; text: string }> = {
  valid: { label: 'JSON válido', dot: 'bg-green', text: 'text-green' },
  invalid: { label: 'JSON inválido', dot: 'bg-red', text: 'text-red' },
  empty: { label: 'Vacío', dot: 'bg-overlay0', text: 'text-overlay1' },
  processing: { label: 'Procesando…', dot: 'animate-pulse bg-yellow', text: 'text-yellow' },
}

export function EditorStatusBar({ document, isProcessing, text, viMode = false }: EditorStatusBarProps) {
  const status = STATUS[isProcessing ? 'processing' : document.status]

  const metrics = useMemo(() => {
    if (text === '') return 'Sin contenido'
    const lines = text.split('\n').length
    return `${lines.toLocaleString('es-AR')} ${lines === 1 ? 'línea' : 'líneas'} · ${text.length.toLocaleString('es-AR')} caracteres`
  }, [text])

  return (
    <div className="flex h-7 shrink-0 items-center justify-between gap-3 border-t border-surface0 bg-crust/40 px-3 text-[10px]">
      <span className={cn('flex items-center gap-1.5 font-medium', status.text)} aria-live="polite">
        <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} aria-hidden="true" />
        {status.label}
      </span>
      <span className="flex min-w-0 items-center gap-2">
        {viMode && (
          <span className="rounded bg-surface0 px-1 font-mono text-[9px] tracking-wide text-mauve uppercase">vi</span>
        )}
        <span className="truncate font-mono text-overlay1">{metrics}</span>
      </span>
    </div>
  )
}
