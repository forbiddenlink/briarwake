import { describe, expect, it } from 'vitest'
import { GRID } from '../src/game/GameConfig'
import { Player } from '../src/game/Player'

describe('Player movement', () => {
  it('can move both up and down from spawn', () => {
    const p = new Player()
    const startY = p.y

    p.update(0.08, new Set<string>(['ArrowUp']))
    expect(p.y).toBeLessThan(startY)

    const afterUp = p.y
    p.update(0.08, new Set<string>(['ArrowDown']))
    expect(p.y).toBeGreaterThan(afterUp)
  })

  it('stays inside vertical player bounds', () => {
    const p = new Player()
    const minY = (GRID.ROWS - GRID.PLAYER_ROWS) * GRID.CELL
    const maxY = (GRID.ROWS - 1) * GRID.CELL - p.h - 2

    p.update(10, new Set<string>(['ArrowUp']))
    expect(p.y).toBe(minY)

    p.update(10, new Set<string>(['ArrowDown']))
    expect(p.y).toBe(maxY)
  })
})

describe('Player blocked by mushrooms', () => {
  // A wall of blocked space to the right of x = 200.
  const wallRight = (r: { x: number; w: number }) => r.x + r.w > 200

  it('slides along a wall instead of freezing on a diagonal push', () => {
    const p = new Player()
    p.x = 200 - p.w - 1
    const startY = p.y
    p.update(0.05, new Set<string>(['ArrowRight', 'ArrowUp']))
    p.slideAgainst(wallRight)
    expect(p.x + p.w).toBeLessThanOrEqual(200)
    expect(p.y).toBeLessThan(startY)
  })

  it('stays put when both axes are blocked', () => {
    const p = new Player()
    const sx = p.x
    const sy = p.y
    p.update(0.05, new Set<string>(['ArrowRight', 'ArrowUp']))
    p.slideAgainst(() => true)
    expect(p.x).toBe(sx)
    expect(p.y).toBe(sy)
  })
})
