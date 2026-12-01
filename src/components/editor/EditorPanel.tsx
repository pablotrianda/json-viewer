import { useCallback, useState } from 'react'
import { downloadTextFile, withJsonExtension } from '../../features/download/download-file'
import { useTab } from '../../hooks/use-active-tab'
import type { JsonActions } from '../../hooks/use-json-actions'
import { useWorkspace } from '../../stores/workspace.store'
import { cn } from '../../utils/cn'
import { EditorStatusBar } from './EditorStatusBar'
import { JsonEditor } from './JsonEditor'
import { SaveDialog } from './SaveDialog'
import { EditorToolbar } from '../toolbar/EditorToolbar'

interface EditorPanelProps {
  actions: JsonActions
  tabId?: string
  className?: string
}

export function EditorPanel({ actions, tabId, className }: EditorPanelProps) {
  const tab = useTab(tabId)
  const isProcessing = useWorkspace((state) => state.processingTabs.includes(tab.id))
  const viMode = useWorkspace((state) => state.settings.viMode)
  const setText = useWorkspace((state) => state.setText)
  const saveTab = useWorkspace((state) => state.saveTab)
  const notify = useWorkspace((state) => state.notify)
  const [saveOpen, setSaveOpen] = useState(false)
  const onChange = useCallback((text: string) => setText(text, tab.id), [setText, tab.id])

  const handleSave = (name: string) => {
    saveTab(tab.id, name)
    notify(`Guardado como ${name}`, 'success')
    setSaveOpen(false)
  }

  const handleDownload = (name: string) => {
    const filename = withJsonExtension(name)
    downloadTextFile(filename, tab.text)
    notify(`Descargado como ${filename}`, 'success')
    setSaveOpen(false)
  }

  return (
    <section
      aria-label="Editor de JSON"
      className={cn('flex min-h-0 flex-col bg-mantle', className ?? 'h-[68vh] lg:h-full')}
    >
      <EditorToolbar actions={actions} onSave={() => setSaveOpen(true)} />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <JsonEditor key={tab.id} value={tab.text} onChange={onChange} viMode={viMode} />
      </div>
      <EditorStatusBar document={tab.document} isProcessing={isProcessing} text={tab.text} viMode={viMode} />
      {saveOpen && (
        <SaveDialog
          initialName={tab.name}
          onSave={handleSave}
          onDownload={handleDownload}
          onClose={() => setSaveOpen(false)}
        />
      )}
    </section>
  )
}
