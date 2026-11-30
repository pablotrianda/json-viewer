import { describe, expect, it } from 'vitest'
import { parseJson } from './parse-json'

describe('parseJson', () => {
  it('parses nested objects and arrays', () => {
    const source = JSON.stringify({
      users: [
        {
          id: 1,
          name: 'Ana Pérez',
          age: 34,
          active: true,
          roles: ['admin', 'editor'],
          address: { city: 'Cipolletti', country: 'AR' },
        },
      ],
      notes: null,
      empty: '',
    })

    const result = parseJson(source)

    expect(result.status).toBe('valid')
    if (result.status !== 'valid') return
    expect(result.value).toEqual({
      users: [
        {
          id: 1,
          name: 'Ana Pérez',
          age: 34,
          active: true,
          roles: ['admin', 'editor'],
          address: { city: 'Cipolletti', country: 'AR' },
        },
      ],
      notes: null,
      empty: '',
    })
  })

  it('accepts primitive JSON values', () => {
    for (const source of ['42', 'true', 'null', '"texto"']) {
      expect(parseJson(source).status).toBe('valid')
    }
  })

  it('treats empty and whitespace-only input as empty', () => {
    expect(parseJson('')).toEqual({ status: 'empty' })
    expect(parseJson('   \n\t ')).toEqual({ status: 'empty' })
  })

  it('reports invalid JSON with line and column', () => {
    const result = parseJson('{\n  "a": 1,\n  "b": 2,\n}')

    expect(result.status).toBe('invalid')
    if (result.status !== 'invalid') return
    expect(result.error.message.length).toBeGreaterThan(0)
    expect(result.error.line).toBe(4)
    expect(result.error.column).toBe(1)
  })

  it('cleans V8 messages and still locates unexpected tokens', () => {
    const result = parseJson('{"a":}')

    expect(result.status).toBe('invalid')
    if (result.status !== 'invalid') return
    expect(result.error.message).not.toContain('is not valid JSON')
    expect(result.error.line).toBe(1)
    expect(result.error.column).toBe(6)
  })

  it('does not throw on truncated input', () => {
    const result = parseJson('{"a": ')

    expect(result.status).toBe('invalid')
    if (result.status !== 'invalid') return
    expect(result.error.message).toBeTruthy()
    expect(result.error.line).toBe(1)
    expect(result.error.column).toBe(7)
  })
})
