import { selectActiveTab, selectTab, useWorkspace } from '../stores/workspace.store'

export function useTab(tabId?: string) {
  return useWorkspace((state) => (tabId ? selectTab(state, tabId) : selectActiveTab(state)))
}
