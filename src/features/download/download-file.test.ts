import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadTextFile, withJsonExtension } from './download-file'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('withJsonExtension', () => {
  it('keeps an existing .json suffix, adds it otherwise, and falls back to the default name', () => {
    expect(withJsonExtension('api.json')).toBe('api.json')
    expect(withJsonExtension('API.JSON')).toBe('API.JSON')
    expect(withJsonExtension('  api  ')).toBe('api.json')
    expect(withJsonExtension('   ')).toBe('documento.json')
  })
})

describe('downloadTextFile', () => {
  it('downloads the text as a json blob with the given filename', () => {
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:test'), revokeObjectURL: vi.fn() })
    let downloaded = ''
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloaded = this.download
    })

    downloadTextFile('api.json', '{"a":1}')

    expect(downloaded).toBe('api.json')
    expect(URL.createObjectURL).toHaveBeenCalledOnce()
  })
})
