import { create } from 'zustand'
import { EMPTY_DOCUMENT, type ParseResult } from '../features/json-parser/parse-json'
import type { JsonPath } from '../types/json'
import { readWorkspace, serializeWorkspace, writeWorkspace } from './workspace-persistence'
import { DEFAULT_SETTINGS, type WorkspaceSettings } from './workspace-settings'

export type ToastTone = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  message: string
  tone: ToastTone
}

export interface WorkspaceTab {
  id: string
  name: string
  text: string
  document: ParseResult
  selectedPath: JsonPath | null
}

interface WorkspaceState {
  tabs: WorkspaceTab[]
  activeTabId: string
  splitTabId: string | null
  processingTabs: string[]
  toasts: Toast[]
  settings: WorkspaceSettings
  welcomeDismissed: boolean
  setText: (text: string, tabId?: string) => void
  setDocument: (document: ParseResult, tabId?: string) => void
  setProcessing: (tabId: string, isProcessing: boolean) => void
  select: (path: JsonPath | null, tabId?: string) => void
  notify: (message: string, tone?: ToastTone) => void
  dismissToast: (id: number) => void
  reset: (tabId?: string) => void
  createTab: () => void
  closeTab: (id: string) => void
  activateTab: (id: string) => void
  renameTab: (id: string, name: string) => void
  toggleSplit: () => void
  setSplitTab: (id: string) => void
  updateSettings: (patch: Partial<WorkspaceSettings>) => void
  saveTab: (tabId?: string, name?: string) => void
  dismissWelcome: () => void
}

let nextToastId = 0
let idCounter = 0
const TOAST_DURATION = 2400
const MAX_TOASTS = 2
const SAVE_DELAY_MS = 250

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  idCounter += 1
  return `tab-${Date.now()}-${idCounter}`
}

function makeTab(name: string): WorkspaceTab {
  return {
    id: createId(),
    name,
    text: '',
    document: EMPTY_DOCUMENT,
    selectedPath: null,
  }
}

function nextDocumentName(tabs: WorkspaceTab[]): string {
  const used = new Set(tabs.map((tab) => tab.name))
  if (!used.has('documento.json')) return 'documento.json'

  let number = 2
  while (used.has(`documento-${number}.json`)) number += 1
  return `documento-${number}.json`
}

function updateTab(tabs: WorkspaceTab[], tabId: string, update: Partial<WorkspaceTab>): WorkspaceTab[] {
  return tabs.map((tab) => (tab.id === tabId ? { ...tab, ...update } : tab))
}

const restored = readWorkspace()
const initialTabs = restored?.tabs ?? [makeTab('documento.json')]
const initialActiveId = restored?.activeTabId ?? initialTabs[0]!.id
const initialSplitId = restored?.splitTabId ?? null
const initialSettings = restored?.settings ?? DEFAULT_SETTINGS
const initialWelcomeDismissed = restored?.welcomeDismissed ?? false

export const useWorkspace = create<WorkspaceState>((set, get) => ({
  tabs: initialTabs,
  activeTabId: initialActiveId,
  splitTabId: initialSplitId,
  processingTabs: [],
  toasts: [],
  settings: initialSettings,
  welcomeDismissed: initialWelcomeDismissed,

  setText: (text, tabId) =>
    set((state) => ({
      tabs: updateTab(state.tabs, tabId ?? state.activeTabId, { text }),
    })),

  setDocument: (document, tabId) =>
    set((state) => ({
      tabs: updateTab(state.tabs, tabId ?? state.activeTabId, { document }),
    })),

  setProcessing: (tabId, isProcessing) =>
    set((state) => {
      const isActive = state.processingTabs.includes(tabId)
      if (isActive === isProcessing) return {}
      return {
        processingTabs: isProcessing
          ? [...state.processingTabs, tabId]
          : state.processingTabs.filter((id) => id !== tabId),
      }
    }),

  select: (selectedPath, tabId) =>
    set((state) => ({
      tabs: updateTab(state.tabs, tabId ?? state.activeTabId, { selectedPath }),
    })),

  notify: (message, tone = 'info') => {
    const id = ++nextToastId
    set((state) => ({ toasts: [...state.toasts, { id, message, tone }].slice(-MAX_TOASTS) }))
    window.setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
    }, TOAST_DURATION)
  },

  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
  },

  reset: (tabId) =>
    set((state) => {
      const id = tabId ?? state.activeTabId
      return {
        tabs: updateTab(state.tabs, id, {
          text: '',
          document: EMPTY_DOCUMENT,
          selectedPath: null,
        }),
        processingTabs: state.processingTabs.filter((processingId) => processingId !== id),
      }
    }),

  createTab: () => {
    const state = get()
    const tab = makeTab(nextDocumentName(state.tabs))
    set({ tabs: [...state.tabs, tab], activeTabId: tab.id })
  },

  closeTab: (id) => {
    const state = get()
    const index = state.tabs.findIndex((tab) => tab.id === id)
    const closing = state.tabs[index]
    if (!closing) return

    const hasContent = closing.text.trim() !== ''
    if (hasContent && typeof window !== 'undefined' && !window.confirm(`¿Cerrar "${closing.name}"? Se perderá su contenido.`)) {
      return
    }

    const remaining = state.tabs.filter((tab) => tab.id !== id)
    const processingTabs = state.processingTabs.filter((processingId) => processingId !== id)

    if (remaining.length === 0) {
      const fresh = makeTab(nextDocumentName(remaining))
      set({ tabs: [fresh], activeTabId: fresh.id, splitTabId: null, processingTabs })
      return
    }

    const neighbor = remaining[Math.min(index, remaining.length - 1)] ?? remaining[0]!
    const activeTabId = state.activeTabId === id ? neighbor.id : state.activeTabId
    let splitTabId = state.splitTabId === id ? null : state.splitTabId
    if (splitTabId === activeTabId) {
      splitTabId = remaining.find((tab) => tab.id !== activeTabId)?.id ?? null
    }

    set({ tabs: remaining, activeTabId, splitTabId, processingTabs })
  },

  activateTab: (id) => {
    const state = get()
    if (id === state.activeTabId || !state.tabs.some((tab) => tab.id === id)) return

    if (id === state.splitTabId) {
      set({ activeTabId: id, splitTabId: state.activeTabId })
      return
    }

    set({ activeTabId: id })
  },

  renameTab: (id, name) => {
    const trimmed = name.trim().slice(0, 60)
    if (trimmed === '') return
    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === id ? { ...tab, name: trimmed } : tab)),
    }))
  },

  toggleSplit: () => {
    const state = get()
    if (state.splitTabId !== null) {
      set({ splitTabId: null })
      return
    }

    const other = state.tabs.find((tab) => tab.id !== state.activeTabId)
    if (other) {
      set({ splitTabId: other.id })
      return
    }

    const tab = makeTab(nextDocumentName(state.tabs))
    set({ tabs: [...state.tabs, tab], splitTabId: tab.id })
  },

  setSplitTab: (id) => {
    const state = get()
    const currentSplitId = state.splitTabId
    if (currentSplitId === null || !state.tabs.some((tab) => tab.id === id)) return

    if (id === state.activeTabId) {
      set({ activeTabId: currentSplitId, splitTabId: id })
      return
    }

    set({ splitTabId: id })
  },

  updateSettings: (patch) =>
    set((state) => ({ settings: { ...state.settings, ...patch } })),

  saveTab: (tabId, name) => {
    const state = get()
    const id = tabId ?? state.activeTabId
    const tab = state.tabs.find((item) => item.id === id)
    if (!tab) return

    const trimmed = name?.trim().slice(0, 60)
    set({
      tabs: updateTab(state.tabs, id, trimmed ? { name: trimmed } : {}),
      welcomeDismissed: true,
    })
    saveNow()
  },

  dismissWelcome: () => {
    if (get().welcomeDismissed) return
    set({ welcomeDismissed: true })
    saveNow()
  },
}))

const FALLBACK_TAB: WorkspaceTab = {
  id: 'fallback',
  name: 'documento.json',
  text: '',
  document: EMPTY_DOCUMENT,
  selectedPath: null,
}

export function selectActiveTab(state: WorkspaceState): WorkspaceTab {
  return state.tabs.find((tab) => tab.id === state.activeTabId) ?? state.tabs[0] ?? FALLBACK_TAB
}

export function selectTab(state: WorkspaceState, tabId: string): WorkspaceTab {
  return state.tabs.find((tab) => tab.id === tabId) ?? selectActiveTab(state)
}

let saveTimer: number | undefined
let lastSaved = serializeWorkspace({
  tabs: initialTabs,
  activeTabId: initialActiveId,
  splitTabId: initialSplitId,
  settings: initialSettings,
  welcomeDismissed: initialWelcomeDismissed,
})

function saveNow(): void {
  const state = useWorkspace.getState()
  const raw = serializeWorkspace(state)
  if (raw === lastSaved) return
  lastSaved = raw
  writeWorkspace(raw)
}

if (typeof window !== 'undefined') {
  useWorkspace.subscribe(() => {
    if (saveTimer !== undefined) window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => {
      saveTimer = undefined
      saveNow()
    }, SAVE_DELAY_MS)
  })

  window.addEventListener('pagehide', () => {
    if (saveTimer !== undefined) {
      window.clearTimeout(saveTimer)
      saveTimer = undefined
    }
    saveNow()
  })
}
