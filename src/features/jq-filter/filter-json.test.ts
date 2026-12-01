import { describe, expect, it } from 'vitest'
import type { JsonValue } from '../../types/json'
import { applyJqFilter } from './filter-json'

const sample: JsonValue = {
  users: [
    { name: 'Ana', active: true, age: 34 },
    { name: 'Leo', active: false, age: 21 },
  ],
  meta: { total: 2 },
}

describe('jq filter', () => {
  it('returns idle for an empty filter', async () => {
    await expect(applyJqFilter(sample, '   ')).resolves.toEqual({ status: 'idle' })
  })

  it('selects, pipes and filters values', async () => {
    await expect(applyJqFilter(sample, '.users[0].name')).resolves.toEqual({ status: 'ok', value: 'Ana' })
    await expect(applyJqFilter(sample, '.users[] | select(.active) | .name')).resolves.toEqual({
      status: 'ok',
      value: 'Ana',
    })
    await expect(applyJqFilter(sample, '.users | length')).resolves.toEqual({ status: 'ok', value: 2 })
    await expect(applyJqFilter(sample, '[.users[].name]')).resolves.toEqual({ status: 'ok', value: ['Ana', 'Leo'] })
  })

  it('reports no results when the filter matches nothing', async () => {
    await expect(applyJqFilter(sample, '.users[] | select(.age > 99)')).resolves.toEqual({ status: 'empty' })
  })

  it('reports invalid syntax instead of throwing', async () => {
    const result = await applyJqFilter(sample, 'garbage(')

    expect(result.status).toBe('invalid')
  })
})
