import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useWorkspace } from '../../stores/workspace.store'
import { Button } from '../common/Button'
import { IconButton } from '../common/IconButton'

const STEPS = [
  'Pegá o escribí tu JSON en el editor: se valida mientras escribís.',
  'Formateá con Ctrl+Shift+F y copiá valores, estructuras o rutas.',
  'Recorré el árbol para ver tipos y la ruta JSONPath de cada nodo.',
  'Abrí pestañas o vista dividida para comparar varios archivos.',
  'Activá modo vi y filtro jq desde el engranaje.',
]

export function WelcomeDialog() {
  const dismissWelcome = useWorkspace((state) => state.dismissWelcome)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setVisible(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (!visible) return null

  const close = () => setVisible(false)

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-crust/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        className="w-full max-w-md rounded-lg border border-surface0 bg-mantle p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="font-mono text-[10px] tracking-wide text-mauve uppercase">por ptrianda.com</p>
          <IconButton label="Cerrar bienvenida" onClick={close}>
            <X size={14} />
          </IconButton>
        </div>

        <h2 id="welcome-title" className="mt-1 text-lg font-semibold tracking-tight text-text">
          JSON Viewer: tu JSON, sin salir del navegador
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-subtext">
          Validá, formateá y explorá JSON con pestañas, vista dividida, modo vi y filtro jq. Nada se envía a un
          servidor.
        </p>

        <ul className="mt-4 space-y-2">
          {STEPS.map((step) => (
            <li key={step} className="flex gap-2 text-xs leading-relaxed text-subtext">
              <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-mauve" />
              {step}
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-surface0 pt-3">
          <a
            href="https://ptrianda.com"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium text-subtext transition-colors hover:text-mauve"
          >
            Conocé ptrianda.com →
          </a>
          <div className="flex gap-1.5">
            <Button
              variant="ghost"
              onClick={() => {
                dismissWelcome()
                close()
              }}
            >
              No volver a mostrar
            </Button>
            <Button variant="primary" onClick={close}>
              Empezar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
