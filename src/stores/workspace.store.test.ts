import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_DOCUMENT } from '../features/json-parser/parse-json'
import { makeTestTab, setWorkspaceTabs } from '../test/workspace'
import { selectActiveTab, useWorkspace } from './workspace.store'

function state() {
  return useWorkspace.getState()
}

function activeTab() {
  return selectActiveTab(state())
}

function tabById(id: string) {
  return state().tabs.find((tab) => tab.id === id)
}

beforeEach(() => {
  vi.restoreAllMocks()
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  setWorkspaceTabs(
    [
      makeTestTab({ id: 'tab-a', name: 'a.json', text: '{"a":1}' }),
      makeTestTab({ id: 'tab-b', name: 'b.json', text: '{"b":2}' }),
    ],
    'tab-a',
  )
})

describe('workspace tabs', () => {
  it('writes text and selection only to the active tab', () => {
    state().setText('{"a":2}')
    state().select(['a'])

    expect(tabById('tab-a')?.text).toBe('{"a":2}')
    expect(tabById('tab-a')?.selectedPath).toEqual(['a'])
    expect(tabById('tab-b')?.text).toBe('{"b":2}')
    expect(tabById('tab-b')?.selectedPath).toBeNull()
  })

  it('keeps each tab content when switching', () => {
    state().setText('{"a":2}')
    state().activateTab('tab-b')

    expect(activeTab().id).toBe('tab-b')
    expect(activeTab().text).toBe('{"b":2}')

    state().setText('{"b":3}')
    state().activateTab('tab-a')

    expect(activeTab().text).toBe('{"a":2}')
    expect(tabById('tab-b')?.text).toBe('{"b":3}')
  })

  it('creates an empty tab and activates it', () => {
    state().createTab()

    const tabs = state().tabs
    expect(tabs).toHaveLength(3)
    expect(activeTab().id).toBe(tabs[2]?.id)
    expect(activeTab().text).toBe('')
    expect(activeTab().document).toEqual(EMPTY_DOCUMENT)
    expect(tabById('tab-a')?.text).toBe('{"a":1}')
  })

  it('renames tabs and ignores empty names', () => {
    state().renameTab('tab-a', '  api.json  ')
    expect(tabById('tab-a')?.name).toBe('api.json')

    state().renameTab('tab-a', '   ')
    expect(tabById('tab-a')?.name).toBe('api.json')
  })

  it('closes the active tab and selects a neighbor', () => {
    state().closeTab('tab-a')

    expect(state().tabs.map((tab) => tab.id)).toEqual(['tab-b'])
    expect(state().activeTabId).toBe('tab-b')
  })

  it('replaces the last tab with a fresh empty one', () => {
    state().closeTab('tab-a')
    state().closeTab('tab-b')

    expect(state().tabs).toHaveLength(1)
    expect(activeTab().text).toBe('')
    expect(activeTab().name).toBe('documento.json')
  })

  it('asks for confirmation before closing a tab with content', () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)

    state().closeTab('tab-a')
    expect(state().tabs).toHaveLength(2)
    expect(confirm).toHaveBeenCalledOnce()

    confirm.mockReturnValue(true)
    state().closeTab('tab-a')
    expect(state().tabs.map((tab) => tab.id)).toEqual(['tab-b'])
  })

  it('resets only the active tab', () => {
    state().reset()

    expect(tabById('tab-a')?.text).toBe('')
    expect(tabById('tab-a')?.document).toEqual(EMPTY_DOCUMENT)
    expect(tabById('tab-a')?.selectedPath).toBeNull()
    expect(tabById('tab-b')?.text).toBe('{"b":2}')
  })

  it('toggles the split view with another tab', () => {
    state().toggleSplit()
    expect(state().splitTabId).toBe('tab-b')

    state().toggleSplit()
    expect(state().splitTabId).toBeNull()
  })

  it('creates a second tab when enabling split on a single tab', () => {
    setWorkspaceTabs([makeTestTab({ id: 'only', name: 'only.json' })], 'only')

    state().toggleSplit()

    expect(state().tabs).toHaveLength(2)
    expect(state().activeTabId).toBe('only')
    expect(state().splitTabId).toBe(state().tabs[1]?.id)
  })

  it('swaps panes when selecting the file already open in the other pane', () => {
    state().toggleSplit()
    state().activateTab('tab-b')

    expect(state().activeTabId).toBe('tab-b')
    expect(state().splitTabId).toBe('tab-a')

    state().setSplitTab('tab-b')

    expect(state().activeTabId).toBe('tab-a')
    expect(state().splitTabId).toBe('tab-b')
  })

  it('turns split off when closing the split tab', () => {
    state().toggleSplit()
    state().closeTab('tab-b')

    expect(state().activeTabId).toBe('tab-a')
    expect(state().splitTabId).toBeNull()
  })

  it('keeps panes distinct when closing the active tab', () => {
    state().toggleSplit()
    state().closeTab('tab-a')

    expect(state().activeTabId).toBe('tab-b')
    expect(state().splitTabId).toBeNull()
  })

  it('updates settings without touching the tabs', () => {
    state().updateSettings({ viMode: true })

    expect(state().settings).toEqual({ viMode: true, jqFilter: false })
    expect(state().tabs.map((tab) => tab.id)).toEqual(['tab-a', 'tab-b'])

    state().updateSettings({ jqFilter: true })
    expect(state().settings).toEqual({ viMode: true, jqFilter: true })
  })

  it('saves the tab under a trimmed name and dismisses the welcome', () => {
    state().saveTab('tab-a', '  api.json  ')

    expect(tabById('tab-a')?.name).toBe('api.json')
    expect(state().welcomeDismissed).toBe(true)
    expect(localStorage.getItem('json-viewer.workspace.v1')).toContain('"api.json"')
  })

  it('keeps the current name when saving without a new one', () => {
    state().saveTab()

    expect(activeTab().name).toBe('a.json')
    expect(state().welcomeDismissed).toBe(true)
  })

  it('dismisses the welcome without touching tabs', () => {
    state().dismissWelcome()

    expect(state().welcomeDismissed).toBe(true)
    expect(state().tabs.map((tab) => tab.id)).toEqual(['tab-a', 'tab-b'])
  })
})
