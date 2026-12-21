import { afterEach, describe, expect, it } from 'vitest'
import { readStored } from '../src/game/Storage'

function fakeStorage(entries: Record<string, string>): Storage {
  const m = new Map(Object.entries(entries))
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
    key: (i: number) => [...m.keys()][i] ?? null,
    get length() {
      return m.size
    },
  }
}

describe('saved data from before the rename', () => {
  const g = globalThis as { localStorage?: Storage }
  afterEach(() => {
    delete g.localStorage
  })

  it('prefers the new key', () => {
    g.localStorage = fakeStorage({ rootwyrm_hi: '900', briarwake_hi: '100' })
    expect(readStored('rootwyrm_hi', 'briarwake_hi')).toBe('900')
  })

  it('falls back to the old key so scores and settings carry over', () => {
    g.localStorage = fakeStorage({ briarwake_hi: '100' })
    expect(readStored('rootwyrm_hi', 'briarwake_hi')).toBe('100')
  })

  it('returns null when neither exists', () => {
    g.localStorage = fakeStorage({})
    expect(readStored('rootwyrm_hi', 'briarwake_hi')).toBeNull()
  })
})
