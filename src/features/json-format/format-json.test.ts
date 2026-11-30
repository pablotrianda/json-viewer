import { describe, expect, it } from 'vitest'
import { formatJson } from './format-json'

describe('formatJson', () => {
  it('formats compact JSON with two spaces', () => {
    const result = formatJson('{"a":1,"b":[1,2],"c":null}')

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.text).toBe('{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ],\n  "c": null\n}')
  })

  it('keeps already formatted JSON stable', () => {
    const source = '{\n  "a": 1\n}'
    const result = formatJson(source)

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.text).toBe(source)
  })

  it('returns the parse error for invalid JSON', () => {
    const result = formatJson('{"a":}')

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error.message.length).toBeGreaterThan(0)
  })

  it('rejects empty input', () => {
    const result = formatJson('  ')

    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error.message).toContain('No hay contenido')
  })
})
