import { Analytics } from '@vercel/analytics/react'
import { EditorPanel } from '../components/editor/EditorPanel'
import { Header } from '../components/layout/Header'
import { TabBar } from '../components/layout/TabBar'
import { WorkspacePane } from '../components/layout/WorkspacePane'
import { Toasts } from '../components/common/Toasts'
import { WelcomeDialog } from '../components/onboarding/WelcomeDialog'
import { TreePanel } from '../components/tree-view/TreePanel'
import { useJsonActions } from '../hooks/use-json-actions'
import { useJsonDocument } from '../hooks/use-json-document'
import { useKeyboardShortcuts } from '../hooks/use-keyboard-shortcuts'
import { useWorkspace } from '../stores/workspace.store'

export default function App() {
  useJsonDocument()
  const actions = useJsonActions()
  const activeTabId = useWorkspace((state) => state.activeTabId)
  const splitTabId = useWorkspace((state) => state.splitTabId)
  const welcomeDismissed = useWorkspace((state) => state.welcomeDismissed)
  const year = new Date().getFullYear()

  useKeyboardShortcuts({ format: actions.format, clear: actions.clear })

  return (
    <div className="flex h-dvh flex-col bg-base text-text">
      <Header />
      <TabBar />

      <main className="min-h-0 flex-1 overflow-y-auto lg:overflow-hidden">
        {splitTabId ? (
          <div className="grid min-h-0 grid-cols-1 gap-px bg-surface0 lg:h-full lg:grid-cols-2">
            <WorkspacePane key={`primary-${activeTabId}`} tabId={activeTabId} pane="primary" />
            <WorkspacePane
              key={`split-${splitTabId}`}
              tabId={splitTabId}
              pane="split"
              className="hidden lg:flex"
            />
          </div>
        ) : (
          <div className="grid min-h-0 grid-cols-1 gap-px bg-surface0 lg:h-full lg:grid-cols-2">
            <EditorPanel actions={actions} />
            <TreePanel key={activeTabId} onLoadExample={actions.loadExample} />
          </div>
        )}
      </main>

      <footer className="flex h-7 shrink-0 items-center justify-center gap-1 border-t border-surface0 bg-crust/60 text-[10px] text-overlay1">
        <span>© {year}</span>
        <span aria-hidden="true">·</span>
        Hecho por{' '}
        <a
          href="https://ptrianda.com"
          rel="noreferrer"
          className="font-medium text-subtext transition-colors hover:text-mauve"
        >
          ptrianda.com
        </a>{' '}
        con 🧉 y 🦾
      </footer>

      <Toasts />

      {!welcomeDismissed && <WelcomeDialog />}

      <Analytics />
    </div>
  )
}
