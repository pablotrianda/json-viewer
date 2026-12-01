import { EMPTY_DOCUMENT } from '../features/json-parser/parse-json'
import type { JsonPath } from '../types/json'
import type { WorkspaceTab } from './workspace.store'
import { parseSettings, type WorkspaceSettings } from './workspace-settings'

export interface WorkspaceSnapshot {
  tabs: WorkspaceTab[]
  activeTabId: string
  splitTabId: string | null
  settings: WorkspaceSettings
  welcomeDismissed: boolean
}

const STORAGE_KEY = 'json-viewer.workspace.v1'

function isJsonPath(value: unknown): value is JsonPath {
  return (
    Array.isArray(value) &&
    value.every(
      (segment) => typeof segment === 'string' || (typeof segment === 'number' && Number.isFinite(segment)),
    )
  )
}

export function serializeWorkspace(
  state: Pick<
    WorkspaceSnapshot,
    'tabs' | 'activeTabId' | 'splitTabId' | 'settings' | 'welcomeDismissed'
  >,
): string {
  return JSON.stringify({
    tabs: state.tabs.map(({ id, name, text, selectedPath }) => ({ id, name, text, selectedPath })),
    activeTabId: state.activeTabId,
    splitTabId: state.splitTabId,
    settings: state.settings,
    welcomeDismissed: state.welcomeDismissed,
  })
}

export function parseWorkspace(raw: string | null): WorkspaceSnapshot | null {
  if (!raw) return null

  try {
    const data = JSON.parse(raw) as {
      tabs?: unknown
      activeTabId?: unknown
      splitTabId?: unknown
      settings?: unknown
      welcomeDismissed?: unknown
    }
    if (!Array.isArray(data.tabs)) return null

    const tabs: WorkspaceTab[] = []
    const seen = new Set<string>()

    for (const item of data.tabs) {
      if (typeof item !== 'object' || item === null) continue
      const record = item as Record<string, unknown>
      const { id, name, text, selectedPath } = record
      if (typeof id !== 'string' || id === '' || seen.has(id)) continue
      if (typeof name !== 'string' || typeof text !== 'string') continue

      seen.add(id)
      tabs.push({
        id,
        name: name.trim().slice(0, 60) || 'documento.json',
        text,
        document: EMPTY_DOCUMENT,
        selectedPath: isJsonPath(selectedPath) ? selectedPath : null,
      })
    }

    if (tabs.length === 0) return null

    const first = tabs[0]!
    const activeTabId =
      typeof data.activeTabId === 'string' && tabs.some((tab) => tab.id === data.activeTabId)
        ? data.activeTabId
        : first.id
    const splitTabId =
      typeof data.splitTabId === 'string' &&
      data.splitTabId !== activeTabId &&
      tabs.some((tab) => tab.id === data.splitTabId)
        ? data.splitTabId
        : null

    return {
      tabs,
      activeTabId,
      splitTabId,
      settings: parseSettings(data.settings),
      welcomeDismissed: data.welcomeDismissed === true,
    }
  } catch {
    return null
  }
}

export function readWorkspace(): WorkspaceSnapshot | null {
  if (typeof window === 'undefined') return null
  try {
    return parseWorkspace(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function writeWorkspace(raw: string): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // Storage can be unavailable (private mode) or full; the app keeps working in memory.
  }
}
