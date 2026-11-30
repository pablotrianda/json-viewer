import { Braces, Sparkles } from 'lucide-react'
import { Button } from './Button'

interface EmptyStateProps {
  onLoadExample: () => void
}

export function EmptyState({ onLoadExample }: EmptyStateProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-surface1 bg-surface0/60">
        <Braces size={26} className="text-mauve" aria-hidden="true" />
      </div>
      <h2 className="text-sm font-semibold text-text">Tu JSON aparece aquí</h2>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-subtext">
        Pega o escribe JSON en el editor. La estructura se analiza localmente, sin enviar nada a ningún servidor.
      </p>
      <Button
        variant="primary"
        className="mt-5"
        icon={<Sparkles size={14} />}
        onClick={onLoadExample}
      >
        Cargar ejemplo
      </Button>
      <p className="mt-4 font-mono text-[10px] text-overlay0">También puedes pegar con Ctrl+V</p>
    </div>
  )
}
