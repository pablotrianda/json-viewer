import { AlertCircle } from 'lucide-react'
import type { JsonError } from '../../features/json-parser/parse-json'

interface ErrorCardProps {
  error: JsonError
}

export function ErrorCard({ error }: ErrorCardProps) {
  const location =
    error.line === undefined ? null : `Línea ${error.line}${error.column === undefined ? '' : `, columna ${error.column}`}`

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <div role="alert" className="w-full max-w-md rounded-lg border border-red/30 bg-red/5 p-4">
        <div className="flex items-start gap-2.5">
          <AlertCircle size={17} className="mt-0.5 shrink-0 text-red" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-red">JSON inválido</h2>
            <p className="mt-1 text-xs leading-relaxed break-words text-text">{error.message}</p>
            {location && <p className="mt-2 font-mono text-[11px] text-subtext">{location}</p>}
            <p className="mt-3 border-t border-red/15 pt-2.5 text-[11px] leading-relaxed text-overlay1">
              Revisa comas, comillas y llaves. Tu contenido permanece intacto en el editor.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
