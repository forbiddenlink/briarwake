import { describe, expect, it, vi } from 'vitest'
import { GRID } from '../src/game/GameConfig'
import {
  getSetPiece,
  getSetPieceSpawns,
  getWaveComposition,
  getWaveNote,
} from '../src/game/GameMode'
import { fakeCanvas, installFakeDom } from './helpers/fakeDom'

// The last wave of each 4-wave theme is a finale: one of three set-pieces,
// built from the same Thornworm rules, so each theme ends on a wave that
// plays differently from the ones before it.
describe('Set-piece waves', () => {
  it('the HUD warns one wave ahead and names the finale while it plays', () => {
    expect(getWaveNote(1)).toBeNull()
    expect(getWaveNote(2)).toBeNull()
    expect(getWaveNote(3)).toBe('FINALE NEXT')
    expect(getWaveNote(4)).toBe('TWIN BRIARS')
    expect(getWaveNote(5)).toBeNull()
    expect(getWaveNote(7)).toBe('FINALE NEXT')
    expect(getWaveNote(8)).toBe('THE SWARM')
    expect(getWaveNote(12)).toBe('THE OLD ROOT')
  })

  it('only the last wave of each theme is a set-piece', () => {
    for (const level of [1, 2, 3, 5, 6, 7, 9]) expect(getSetPiece(level)).toBeNull()
    expect(getSetPiece(4)).toBe('twin')
    expect(getSetPiece(8)).toBe('swarm')
    expect(getSetPiece(12)).toBe('longbody')
    expect(getSetPiece(16)).toBe('twin')
  })

  it('twin sends two mirrored bodies that start apart', () => {
    for (const mode of ['classic', 'enhanced'] as const) {
      const spawns = getSetPieceSpawns('twin', 4, mode)
      expect(spawns).toHaveLength(2)
      expect(spawns.map((s) => s.dir).sort()).toEqual([-1, 1])
      const cells = spawns.flatMap((s) =>
        Array.from({ length: s.len }, (_, i) => s.col - i * s.dir)
      )
      expect(new Set(cells).size).toBe(cells.length)
      for (const c of cells) {
        expect(c).toBeGreaterThanOrEqual(0)
        expect(c).toBeLessThan(GRID.COLS)
      }
    }
  })

  it('twin never gets easier on a repeat and outweighs a normal wave', () => {
    for (const mode of ['classic', 'enhanced'] as const) {
      let prev = 0
      for (const level of [4, 16, 28, 40]) {
        const total = getSetPieceSpawns('twin', level, mode).reduce((n, s) => n + s.len, 0)
        const normal = getWaveComposition(level, mode)
        expect(total).toBeGreaterThanOrEqual(prev)
        expect(total).toBeGreaterThan(normal.mainLength + normal.loneHeads)
        prev = total
      }
    }
  })

  it('swarm is heads only, at least as many segments as a normal wave', () => {
    const spawns = getSetPieceSpawns('swarm', 8, 'classic')
    const normal = getWaveComposition(8, 'classic')
    expect(spawns.every((s) => s.len === 1)).toBe(true)
    expect(spawns.length).toBeGreaterThanOrEqual(normal.mainLength + normal.loneHeads)
    expect(new Set(spawns.map((s) => s.col)).size).toBe(spawns.length)
  })

  it('longbody is one body longer than any normal main body and fits the field', () => {
    const [body, ...rest] = getSetPieceSpawns('longbody', 12, 'enhanced')
    expect(rest).toHaveLength(0)
    expect(body.len).toBeGreaterThan(14)
    expect(body.col - (body.len - 1) * body.dir).toBeGreaterThanOrEqual(0)
  })
})

vi.setConfig({ testTimeout: 30_000 })

describe('Engine: set-piece wave', () => {
  it('spawns the twin finale on wave 4 and a normal wave on wave 5', async () => {
    installFakeDom()
    const { Engine } = await import('../src/game/Engine')
    // any: the test drives the private level setup directly
    const engine = new Engine(fakeCanvas(), 800, 592) as any
    engine.startNewGame(0xc0ffee)

    engine.level = 4
    engine.startLevel()
    expect(engine.centipedes).toHaveLength(2)
    expect(engine.setPieceIntroT).toBeGreaterThan(0)

    engine.level = 5
    engine.startLevel()
    const normal = getWaveComposition(5, engine.settings.gameMode)
    expect(engine.centipedes).toHaveLength(1 + normal.loneHeads)
    expect(engine.setPieceIntroT).toBe(0)
  })
})
