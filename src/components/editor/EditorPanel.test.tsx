import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EXAMPLE_JSON } from '../../features/json-example/example-json'
import { EMPTY_DOCUMENT } from '../../features/json-parser/parse-json'
import { useJsonActions } from '../../hooks/use-json-actions'
import { useWorkspace } from '../../stores/workspace.store'
import { resetWorkspace } from '../../test/workspace'
import { EditorPanel } from './EditorPanel'

vi.mock('./JsonEditor', () => ({
  JsonEditor: () => <div data-testid="json-editor" />,
}))

vi.mock('../../features/download/download-file', () => ({
  downloadTextFile: vi.fn(),
  withJsonExtension: (name: string) => (/\.json$/i.test(name) ? name : `${name}.json`),
}))

function Harness() {
  const actions = useJsonActions()
  return <EditorPanel actions={actions} />
}

const writeText = vi.fn().mockResolvedValue(undefined)

// userEvent.setup() installs its own clipboard stub, so restore ours afterwards.
function setupUser() {
  const user = userEvent.setup()
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  return user
}

function activeTab() {
  return useWorkspace.getState().tabs[0]
}

beforeEach(() => {
  writeText.mockClear()
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  resetWorkspace()
})

describe('EditorPanel', () => {
  it('formats valid JSON with two spaces', async () => {
    const user = setupUser()
    resetWorkspace({ text: '{"a":1,"b":[true,null]}' })
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Formatear' }))

    expect(activeTab()?.text).toBe('{\n  "a": 1,\n  "b": [\n    true,\n    null\n  ]\n}')
    expect(useWorkspace.getState().toasts.at(-1)?.tone).toBe('success')
  })

  it('keeps invalid content when formatting fails', async () => {
    const user = setupUser()
    const invalid = '{"a":}'
    resetWorkspace({ text: invalid })
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Formatear' }))

    expect(activeTab()?.text).toBe(invalid)
    expect(useWorkspace.getState().toasts.at(-1)?.tone).toBe('error')
  })

  it('clears the editor and the selection', async () => {
    const user = setupUser()
    resetWorkspace({ text: '{"a":1}', selectedPath: ['a'] })
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Limpiar editor' }))

    expect(activeTab()?.text).toBe('')
    expect(activeTab()?.selectedPath).toBeNull()
    expect(activeTab()?.document).toEqual(EMPTY_DOCUMENT)
  })

  it('loads the example document', async () => {
    const user = setupUser()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Cargar ejemplo' }))

    expect(activeTab()?.text).toBe(EXAMPLE_JSON)
  })

  it('copies the whole editor content', async () => {
    const user = setupUser()
    resetWorkspace({ text: '{"a":1}' })
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Copiar JSON' }))

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('{"a":1}'))
    expect(useWorkspace.getState().toasts.at(-1)?.tone).toBe('success')
  })

  it('does not copy empty content', async () => {
    const user = setupUser()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Copiar JSON' }))

    expect(writeText).not.toHaveBeenCalled()
    expect(useWorkspace.getState().toasts.at(-1)?.tone).toBe('info')
  })

  it('saves the file with a name and dismisses the welcome', async () => {
    const user = setupUser()
    resetWorkspace({ text: '{"a":1}' })
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Guardar archivo' }))
    const input = screen.getByLabelText('Nombre del archivo')
    await user.clear(input)
    await user.type(input, 'api.json')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(activeTab()?.name).toBe('api.json')
    expect(useWorkspace.getState().welcomeDismissed).toBe(true)
    expect(useWorkspace.getState().toasts.at(-1)?.message).toBe('Guardado como api.json')
  })

  it('downloads the file with a json extension', async () => {
    const user = setupUser()
    resetWorkspace({ text: '{"a":1}', name: 'api' })
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Guardar archivo' }))
    await user.click(screen.getByRole('button', { name: 'Descargar' }))

    expect(useWorkspace.getState().toasts.at(-1)?.message).toBe('Descargado como api.json')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
