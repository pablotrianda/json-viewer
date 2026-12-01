import { EMPTY_DOCUMENT } from '../features/json-parser/parse-json'
import { useWorkspace, type WorkspaceTab } from '../stores/workspace.store'
import { DEFAULT_SETTINGS } from '../stores/workspace-settings'

let testTabId = 0

export function makeTestTab(overrides: Partial<WorkspaceTab> = {}): WorkspaceTab {
  testTabId += 1
  return {
    id: `test-tab-${testTabId}`,
    name: 'documento.json',
    text: '',
    document: EMPTY_DOCUMENT,
    selectedPath: null,
    ...overrides,
  }
}

export function resetWorkspace(overrides: Partial<WorkspaceTab> = {}): WorkspaceTab {
  const tab = makeTestTab(overrides)
  useWorkspace.setState({
    tabs: [tab],
    activeTabId: tab.id,
    splitTabId: null,
    processingTabs: [],
    toasts: [],
    settings: DEFAULT_SETTINGS,
    welcomeDismissed: false,
  })
  return tab
}

export function setWorkspaceTabs(
  tabs: WorkspaceTab[],
  activeTabId = tabs[0]?.id ?? '',
  splitTabId: string | null = null,
): void {
  useWorkspace.setState({
    tabs,
    activeTabId,
    splitTabId,
    processingTabs: [],
    toasts: [],
    settings: DEFAULT_SETTINGS,
    welcomeDismissed: false,
  })
}
