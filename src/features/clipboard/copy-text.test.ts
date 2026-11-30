import { afterEach, describe, expect, it, vi } from 'vitest'
import { copyText } from './copy-text'

function mockClipboard(writeText: (text: string) => Promise<void>): void {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
}

afterEach(() => {
  vi.restoreAllMocks()
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
})

describe('copyText', () => {
  it('copies with the Clipboard API', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    mockClipboard(writeText)

    await expect(copyText('{"a":1}')).resolves.toBe(true)
    expect(writeText).toHaveBeenCalledWith('{"a":1}')
  })

  it('falls back to execCommand when the Clipboard API fails', async () => {
    mockClipboard(vi.fn().mockRejectedValue(new Error('denied')))
    const execCommand = vi.fn().mockReturnValue(true)
    Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand })

    await expect(copyText('hola')).resolves.toBe(true)
    expect(execCommand).toHaveBeenCalledWith('copy')
  })

  it('returns false when both paths fail', async () => {
    mockClipboard(vi.fn().mockRejectedValue(new Error('denied')))
    Object.defineProperty(document, 'execCommand', { configurable: true, value: undefined })

    await expect(copyText('hola')).resolves.toBe(false)
  })
})
