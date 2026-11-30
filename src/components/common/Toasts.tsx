import { AlertCircle, Check, Info, X } from 'lucide-react'
import { useWorkspace, type ToastTone } from '../../stores/workspace.store'

const TONE_STYLES: Record<ToastTone, { icon: typeof Check; className: string }> = {
  success: { icon: Check, className: 'text-green' },
  error: { icon: AlertCircle, className: 'text-red' },
  info: { icon: Info, className: 'text-blue' },
}

export function Toasts() {
  const toasts = useWorkspace((state) => state.toasts)
  const dismissToast = useWorkspace((state) => state.dismissToast)

  return (
    <div
      aria-live="polite"
      aria-label="Notificaciones"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(92vw,22rem)] flex-col gap-2"
    >
      {toasts.map((toast) => {
        const { icon: Icon, className } = TONE_STYLES[toast.tone]
        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex animate-[toast-in_160ms_ease-out] items-start gap-2.5 rounded-lg border border-surface1 bg-surface0/95 px-3 py-2.5 shadow-lg shadow-crust/40 backdrop-blur"
          >
            <Icon size={15} className={`mt-0.5 shrink-0 ${className}`} aria-hidden="true" />
            <p className="flex-1 text-xs leading-relaxed text-text">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Cerrar notificación"
              className="mt-0.5 rounded p-0.5 text-overlay1 transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-mauve/60"
            >
              <X size={13} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
