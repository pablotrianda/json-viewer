import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeTestTab, setWorkspaceTabs } from '../../test/workspace'
import { useWorkspace } from '../../stores/workspace.store'
import { TabBar } from './TabBar'

beforeEach(() => {
  vi.restoreAllMocks()
  setWorkspaceTabs(
    [
      makeTestTab({
        id: 'tab-a',
        name: 'uno.json',
        text: '',
        document: { status: 'valid', value: { a: 1 } },
      }),
      makeTestTab({ id: 'tab-b', name: 'dos.json' }),
    ],
    'tab-a',
  )
})

describe('TabBar', () => {
  it('renders every tab and switches the active one', async () => {
    const user = userEvent.setup()
    render(<TabBar />)

    expect(screen.getAllByRole('tab')).toHaveLength(2)
    expect(screen.getByRole('tab', { name: 'uno.json' })).toHaveAttribute('aria-selected', 'true')

    await user.click(screen.getByRole('tab', { name: 'dos.json' }))

    expect(useWorkspace.getState().activeTabId).toBe('tab-b')
    expect(screen.getByRole('tab', { name: 'dos.json' })).toHaveAttribute('aria-selected', 'true')
  })

  it('creates a new tab', async () => {
    const user = userEvent.setup()
    render(<TabBar />)

    await user.click(screen.getByRole('button', { name: 'Nueva pestaña' }))

    const tabs = useWorkspace.getState().tabs
    expect(tabs).toHaveLength(3)
    expect(screen.getAllByRole('tab')).toHaveLength(3)
    expect(useWorkspace.getState().activeTabId).toBe(tabs[2]?.id)
  })

  it('renames a tab with a double click', async () => {
    const user = userEvent.setup()
    render(<TabBar />)

    await user.dblClick(screen.getByRole('tab', { name: 'uno.json' }))
    const input = screen.getByRole('textbox', { name: 'Nombre de pestaña' })
    await user.clear(input)
    await user.type(input, 'api.json{Enter}')

    expect(screen.getByRole('tab', { name: 'api.json' })).toBeInTheDocument()
    expect(useWorkspace.getState().tabs[0]?.name).toBe('api.json')
  })

  it('cancels a rename with Escape', async () => {
    const user = userEvent.setup()
    render(<TabBar />)

    await user.dblClick(screen.getByRole('tab', { name: 'uno.json' }))
    const input = screen.getByRole('textbox', { name: 'Nombre de pestaña' })
    await user.clear(input)
    await user.type(input, 'otro.json{Escape}')

    expect(screen.getByRole('tab', { name: 'uno.json' })).toBeInTheDocument()
  })

  it('closes a tab and keeps at least one tab', async () => {
    const user = userEvent.setup()
    render(<TabBar />)

    await user.click(screen.getByRole('button', { name: 'Cerrar dos.json' }))
    expect(useWorkspace.getState().tabs.map((tab) => tab.id)).toEqual(['tab-a'])

    await user.click(screen.getByRole('button', { name: 'Cerrar uno.json' }))
    expect(useWorkspace.getState().tabs).toHaveLength(1)
    expect(useWorkspace.getState().tabs[0]?.name).toBe('documento.json')
  })

  it('toggles the split view', async () => {
    const user = userEvent.setup()
    render(<TabBar />)

    await user.click(screen.getByRole('button', { name: 'Vista dividida' }))

    expect(useWorkspace.getState().splitTabId).toBe('tab-b')
    expect(screen.getByRole('button', { name: 'Cerrar vista dividida' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
