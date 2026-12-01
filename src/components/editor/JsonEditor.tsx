import { useEffect, useRef } from 'react'
import { basicSetup } from 'codemirror'
import { json } from '@codemirror/lang-json'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView, placeholder } from '@codemirror/view'
import { vim } from '@replit/codemirror-vim'
import { catppuccinEditor } from './editor-theme'

interface JsonEditorProps {
  value: string
  onChange: (value: string) => void
  viMode?: boolean
}

export function JsonEditor({ value, onChange, viMode = false }: JsonEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const onChangeRef = useRef(onChange)
  const vimCompartment = useRef(new Compartment())

  onChangeRef.current = onChange

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          json(),
          catppuccinEditor,
          vimCompartment.current.of(viMode ? vim() : []),
          EditorView.lineWrapping,
          placeholder('Pega tu JSON aquí…'),
          EditorView.contentAttributes.of({
            'aria-label': 'Editor de JSON',
            spellcheck: 'false',
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString())
          }),
        ],
      }),
      parent: host,
    })

    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
    // The editor is created once; props are kept fresh through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({ effects: vimCompartment.current.reconfigure(viMode ? vim() : []) })
  }, [viMode])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return

    const current = view.state.doc.toString()
    if (current !== value) {
      view.dispatch({ changes: { from: 0, to: current.length, insert: value } })
    }
  }, [value])

  return <div ref={hostRef} className="h-full min-h-0 overflow-hidden" />
}
