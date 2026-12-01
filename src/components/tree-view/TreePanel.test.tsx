import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { JsonValue } from '../../types/json'
import { useWorkspace } from '../../stores/workspace.store'
import { resetWorkspace } from '../../test/workspace'
import { TreePanel } from './TreePanel'

const sample: JsonValue = {
  name: 'Ana Pérez',
  age: 34,
  active: true,
  notes: null,
  empty: '',
  roles: ['admin', 'editor'],
  address: { city: 'Cipolletti', country: 'AR' },
}

const writeText = vi.fn().mockResolvedValue(undefined)

// userEvent.setup() installs its own clipboard stub, so restore ours afterwards.
function setupUser() {
  const user = userEvent.setup()
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  return user
}

beforeEach(() => {
  writeText.mockClear()
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  resetWorkspace({ document: { status: 'valid', value: sample } })
})

describe('TreePanel', () => {
  it('renders nested objects, arrays and every primitive type', () => {
    render(<TreePanel onLoadExample={vi.fn()} />)

    expect(screen.getByText('"Ana Pérez"')).toBeInTheDocument()
    expect(screen.getByText('34', { selector: '[data-type="number"]' })).toBeInTheDocument()
    expect(screen.getByText('true', { selector: '[data-type="boolean"]' })).toBeInTheDocument()
    expect(screen.getByText('null', { selector: '[data-type="null"]' })).toBeInTheDocument()
    expect(screen.getByText('""', { selector: '[data-type="string"]' })).toBeInTheDocument()
    expect(screen.getByText('"admin"')).toBeInTheDocument()
    expect(screen.getByText('"Cipolletti"')).toBeInTheDocument()
    expect(screen.getByText('2 elementos')).toBeInTheDocument()
  })

  it('expands and collapses containers', async () => {
    const user = setupUser()
    render(<TreePanel onLoadExample={vi.fn()} />)

    expect(screen.getByText('"Cipolletti"')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Contraer address' }))
    expect(screen.queryByText('"Cipolletti"')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expandir address' }))
    expect(screen.getByText('"Cipolletti"')).toBeInTheDocument()
  })

  it('expands and collapses the whole tree', async () => {
    const user = setupUser()
    render(<TreePanel onLoadExample={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Contraer todo' }))
    expect(screen.queryByText('"Ana Pérez"')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expandir todo' }))
    expect(screen.getByText('"Ana Pérez"')).toBeInTheDocument()
  })

  it('copies values, structures and the selected path', async () => {
    const user = setupUser()
    render(<TreePanel onLoadExample={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Copiar valor name' }))
    await waitFor(() => expect(writeText).toHaveBeenLastCalledWith('Ana Pérez'))

    await user.click(screen.getByRole('button', { name: 'Copiar estructura address' }))
    await waitFor(() =>
      expect(writeText).toHaveBeenLastCalledWith(JSON.stringify({ city: 'Cipolletti', country: 'AR' }, null, 2)),
    )

    await user.click(screen.getByText('"Ana Pérez"'))
    expect(screen.getByText('$.name')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Copiar ruta' }))
    await waitFor(() => expect(writeText).toHaveBeenLastCalledWith('$.name'))
  })

  it('shows the empty state and loads the example', async () => {
    const user = setupUser()
    const onLoadExample = vi.fn()
    resetWorkspace({ document: { status: 'empty' } })

    render(<TreePanel onLoadExample={onLoadExample} />)

    expect(screen.getByText('Tu JSON aparece aquí')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cargar ejemplo' }))
    expect(onLoadExample).toHaveBeenCalledOnce()
  })

  it('shows parse errors with their location', () => {
    resetWorkspace({
      document: {
        status: 'invalid',
        error: { message: 'Unexpected token }', line: 3, column: 1 },
      },
    })

    render(<TreePanel onLoadExample={vi.fn()} />)

    expect(screen.getByRole('alert')).toHaveTextContent('JSON inválido')
    expect(screen.getByText('Línea 3, columna 1')).toBeInTheDocument()
  })

  it('renders a valid null document', () => {
    resetWorkspace({ document: { status: 'valid', value: null } })

    render(<TreePanel onLoadExample={vi.fn()} />)

    expect(screen.getByText('null', { selector: '[data-type="null"]' })).toBeInTheDocument()
  })

  it('filters the tree with jq when the setting is enabled', async () => {
    const user = setupUser()
    useWorkspace.getState().updateSettings({ jqFilter: true })
    render(<TreePanel onLoadExample={vi.fn()} />)

    await user.type(screen.getByLabelText('Filtro jq'), '.address.city')

    await waitFor(
      () => {
        expect(screen.getByText('"Cipolletti"')).toBeInTheDocument()
        expect(screen.queryByText('users')).not.toBeInTheDocument()
      },
      { timeout: 5000 },
    )
    expect(screen.getByText('resultado')).toBeInTheDocument()
    expect(screen.queryByText('34', { selector: '[data-type="number"]' })).not.toBeInTheDocument()
  })

  it('shows an error when the jq filter is invalid', async () => {
    const user = setupUser()
    useWorkspace.getState().updateSettings({ jqFilter: true })
    render(<TreePanel onLoadExample={vi.fn()} />)

    await user.type(screen.getByLabelText('Filtro jq'), 'garbage(')

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Sintaxis jq inválida'), {
      timeout: 5000,
    })
  })
})
