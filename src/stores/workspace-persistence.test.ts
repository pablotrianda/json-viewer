import { describe, expect, it } from 'vitest'
import { EMPTY_DOCUMENT } from '../features/json-parser/parse-json'
import { makeTestTab } from '../test/workspace'
import { parseWorkspace, serializeWorkspace } from './workspace-persistence'

describe('workspace persistence', () => {
  it('round-trips tabs without the derived parse result', () => {
    const tabs = [
      makeTestTab({ id: 'a', name: 'a.json', text: '{"a":1}', selectedPath: ['a'] }),
      makeTestTab({ id: 'b', name: 'b.json', text: '[1,2]' }),
    ]

    const raw = serializeWorkspace({
      tabs,
      activeTabId: 'b',
      splitTabId: 'a',
      settings: { viMode: true, jqFilter: false },
      welcomeDismissed: true,
    })
    const restored = parseWorkspace(raw)

    expect(raw).not.toContain('document')
    expect(restored?.tabs.map((tab) => [tab.id, tab.name, tab.text])).toEqual([
      ['a', 'a.json', '{"a":1}'],
      ['b', 'b.json', '[1,2]'],
    ])
    expect(restored?.tabs[0]?.document).toEqual(EMPTY_DOCUMENT)
    expect(restored?.tabs[0]?.selectedPath).toEqual(['a'])
    expect(restored?.activeTabId).toBe('b')
    expect(restored?.splitTabId).toBe('a')
    expect(restored?.settings).toEqual({ viMode: true, jqFilter: false })
    expect(restored?.welcomeDismissed).toBe(true)
  })

  it('ignores invalid data and duplicate ids', () => {
    expect(parseWorkspace('not json')).toBeNull()
    expect(parseWorkspace(JSON.stringify({ tabs: [] }))).toBeNull()

    const raw = JSON.stringify({
      tabs: [
        { id: 'a', name: 'a.json', text: '' },
        { id: 'a', name: 'dup.json', text: '' },
        { id: 'b', name: 3, text: '' },
      ],
    })

    expect(parseWorkspace(raw)?.tabs.map((tab) => tab.id)).toEqual(['a'])
  })

  it('drops a split tab equal to the active one', () => {
    const raw = JSON.stringify({
      tabs: [{ id: 'a', name: 'a.json', text: '' }],
      activeTabId: 'a',
      splitTabId: 'a',
    })

    expect(parseWorkspace(raw)?.splitTabId).toBeNull()
  })

  it('restores settings and falls back to defaults when they are missing or invalid', () => {
    const base = { tabs: [{ id: 'a', name: 'a.json', text: '' }], activeTabId: 'a', splitTabId: null }

    expect(parseWorkspace(JSON.stringify({ ...base, settings: { viMode: true, jqFilter: true } }))?.settings).toEqual({
      viMode: true,
      jqFilter: true,
    })
    expect(parseWorkspace(JSON.stringify(base))?.settings).toEqual({ viMode: false, jqFilter: false })
    expect(
      parseWorkspace(JSON.stringify({ ...base, settings: { viMode: 'yes', jqFilter: 1 } }))?.settings,
    ).toEqual({ viMode: false, jqFilter: false })
    expect(parseWorkspace(JSON.stringify(base))?.welcomeDismissed).toBe(false)
  })
})
