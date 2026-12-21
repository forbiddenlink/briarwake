import { COLS, DENSITY, PLAYER_ROWS, PSYCHEDELIC, REFLECTED_BULLET, ROWS } from './Constants'
import { TIMERS } from './GameConfig'

export type GameMode = 'classic' | 'enhanced'

export const DEFAULT_GAME_MODE: GameMode = 'classic'

export interface LevelTuning {
  mushroomDensity: number
  centipedeLength: number
  spiderMin: number
  spiderMax: number
  skitterMin: number
  skitterMax: number
}

// Classic Weaver gap, counted only while no Weaver is on screen. Footage shows
// one at a time, 8-28s between appearances in a wave; a Weaver lives ~2-5s.
const CLASSIC_WEAVER_GAP = { MIN: 8, MAX: 20, MIN_FLOOR: 4, MAX_FLOOR: 10 } as const

const CLASSIC_SKITTER_GAP = { MIN: 14, MAX: 26, MIN_FLOOR: 8, MAX_FLOOR: 14 } as const

function getClassicTuning(level: number): LevelTuning {
  const l = Math.max(1, level)
  return {
    mushroomDensity: 0.14 + Math.min(0.13, (l - 1) * 0.018),
    centipedeLength: Math.min(16, 10 + Math.floor(l * 2)),
    spiderMin: Math.max(CLASSIC_WEAVER_GAP.MIN_FLOOR, CLASSIC_WEAVER_GAP.MIN - (l - 1) * 0.3),
    spiderMax: Math.max(CLASSIC_WEAVER_GAP.MAX_FLOOR, CLASSIC_WEAVER_GAP.MAX - (l - 1) * 0.8),
    // Tamsin was arriving 5 to 6 times a minute on wave 1 (bot simulation), which
    // made a 1,000-point enemy the main source of score. Roughly halved here. No
    // source gives any reference rate, so this is remake tuning.
    skitterMin: Math.max(CLASSIC_SKITTER_GAP.MIN_FLOOR, CLASSIC_SKITTER_GAP.MIN - (l - 1) * 0.4),
    skitterMax: Math.max(CLASSIC_SKITTER_GAP.MAX_FLOOR, CLASSIC_SKITTER_GAP.MAX - (l - 1) * 0.8),
  }
}

export function getLevelTuning(level: number, mode: GameMode): LevelTuning {
  const classic = getClassicTuning(level)
  if (mode === 'classic') return classic

  const l = Math.max(1, level)
  return {
    mushroomDensity: Math.min(0.34, classic.mushroomDensity + 0.03),
    centipedeLength: Math.min(20, classic.centipedeLength + 2),
    spiderMin: Math.max(1.1, Math.max(1.5, TIMERS.SPAWN_SPIDER_MIN - l * 0.2) * 0.82),
    spiderMax: Math.max(2.2, Math.max(3.0, TIMERS.SPAWN_SPIDER_MAX - l * 0.3) * 0.82),
    // Enhanced keeps its original, busier skitter cadence.
    skitterMin: Math.max(2.2, Math.max(3.0, TIMERS.SPAWN_SKITTER_MIN - l * 0.25) * 0.82),
    skitterMax: Math.max(4.2, Math.max(6.0, TIMERS.SPAWN_SKITTER_MAX - l * 0.4) * 0.82),
  }
}

export function getFallingMushroomChance(level: number, mode: GameMode): number {
  const classicChance = Math.min(0.25, 0.04 + Math.max(1, level) * 0.01)
  if (mode === 'classic') return classicChance
  return Math.min(0.4, classicChance * 1.45)
}

export function getTouchdownRules(mode: GameMode): { segmentCap: number; friendCooldown: number } {
  if (mode === 'classic') {
    return { segmentCap: 42, friendCooldown: 1.4 }
  }
  return { segmentCap: 56, friendCooldown: 0.9 }
}

export function usesModernScoring(mode: GameMode): boolean {
  return mode === 'enhanced'
}

// The separate score-coin/frenzy system is an Enhanced addition. It is distinct
// from Rootwyrm's Bloom coins, which are represented by PowerUp in both modes.
export function spawnsCoins(mode: GameMode): boolean {
  return mode === 'enhanced'
}

export function usesPsychedelicMushrooms(level: number, mode: GameMode): boolean {
  void mode
  return level >= PSYCHEDELIC.START_WAVE
}

// Reflecting mushrooms are an classic mechanic (two independent reviews
// describe late-game mushrooms that bounce the shot back), so both modes use
// them. `enabled` is the player's Options toggle. The start wave is calibration.
export function usesReflectiveMushrooms(level: number, mode: GameMode, enabled = true): boolean {
  void mode
  return enabled && level >= REFLECTED_BULLET.START_WAVE
}

export function getReflectedSpeedMultiplier(mode: GameMode): number {
  return mode === 'classic'
    ? REFLECTED_BULLET.CLASSIC_SPEED_MULTIPLIER
    : REFLECTED_BULLET.SPEED_MULTIPLIER
}

// Reviews of the reference game say Bloom coins come out of destroyed mushrooms.
// Classic follows that. Enhanced also keeps its older enemy-kill drops.
export function enemiesDropYummies(mode: GameMode): boolean {
  return mode === 'enhanced'
}

export const ENHANCED_MAX_WEAVERS = 2

// The original guide says a Thornworm touchdown "invites his friends in to
// help celebrate", so reinforcements apply to both profiles.
// Classic holds the Weaver timer while one is alive, so they never stack.
export function tickWeaverSpawn(
  timer: number,
  dt: number,
  alive: number,
  mode: GameMode
): { timer: number; spawn: boolean } {
  if (mode === 'classic' && alive > 0) return { timer, spawn: false }
  // Enhanced stacks them, but never more than two at once, matching the cap the
  // touchdown reinforcements already use. This bounds the worst case; it does not
  // change the average rate, which is set by the Enhanced spawn window.
  if (mode === 'enhanced' && alive >= ENHANCED_MAX_WEAVERS) return { timer, spawn: false }
  const next = timer - dt
  return { timer: next, spawn: next <= 0 }
}

export function spawnsTouchdownFriends(_mode: GameMode): boolean {
  return true
}

export interface WaveComposition {
  mainLength: number
  loneHeads: number
}

// Classic rule: the main body starts at 12 segments and shrinks each
// wave (floored), while extra single-segment "heads" enter independently as waves
// climb. Higher waves get harder through more simultaneous heads + faster motion,
// not a longer body.
export function getWaveComposition(level: number, mode: GameMode): WaveComposition {
  const l = Math.max(1, level)
  const mainLength = Math.max(6, 12 - (l - 1))
  const loneHeads = Math.min(l - 1, 8)
  if (mode === 'classic') return { mainLength, loneHeads }
  // Enhanced: a longer main body and more heads for extra pressure.
  return {
    mainLength: Math.min(14, mainLength + 2),
    loneHeads: Math.min(loneHeads + 2, 12),
  }
}

// Mizzle drops in when the bottom of the field runs low on mushrooms. The
// player zone itself is kept clear (nothing is seeded or planted there), so
// counting only the zone made the check true forever: a flea every cooldown for
// the whole game. The watched band is the zone plus the same number of rows
// above it, which is where the field actually thins out as you shoot.
export function fleaWatchRows(): { start: number; end: number } {
  return { start: ROWS - PLAYER_ROWS * 2, end: ROWS - 1 }
}

export function shouldSpawnFlea(mushroomsInWatchRows: number): boolean {
  return mushroomsInWatchRows < DENSITY.PLAYER_ROWS_MIN_MUSHES
}

// Set-piece waves: the last wave of each 4-wave theme is a finale built from
// the same Thornworm rules, cycling through three shapes so the endless run
// has landmarks. Every other wave keeps the composition above.
export type SetPiece = 'twin' | 'swarm' | 'longbody'

export const SET_PIECE_EVERY = 4
const SET_PIECE_ORDER: SetPiece[] = ['twin', 'swarm', 'longbody']

export const SET_PIECE_NAMES: Record<SetPiece, string> = {
  twin: 'TWIN BRIARS',
  swarm: 'THE SWARM',
  longbody: 'THE OLD ROOT',
}

export function getSetPiece(level: number): SetPiece | null {
  if (level < SET_PIECE_EVERY || level % SET_PIECE_EVERY !== 0) return null
  return SET_PIECE_ORDER[(level / SET_PIECE_EVERY - 1) % SET_PIECE_ORDER.length]
}

// Short HUD line for the theme finale: a warning on the wave before it, and
// the finale's name while it plays. Null on every other wave.
export function getWaveNote(level: number): string | null {
  const piece = getSetPiece(level)
  if (piece) return SET_PIECE_NAMES[piece]
  return getSetPiece(level + 1) ? 'FINALE NEXT' : null
}

export interface ThornwormSpawn {
  len: number
  col: number
  dir: 1 | -1
}

export function getSetPieceSpawns(
  piece: SetPiece,
  level: number,
  mode: GameMode
): ThornwormSpawn[] {
  const comp = getWaveComposition(level, mode)
  const total = comp.mainLength + comp.loneHeads
  if (piece === 'twin') {
    // Two bodies from opposite top corners, heading for each other, carrying
    // half again the wave's segments between them. Sized from the whole wave
    // (body plus heads) because the main body shrinks as waves climb, which
    // made each repeat of this finale smaller than the last. Capped so the
    // mirrored bodies never share a starting cell.
    const len = Math.min(11, Math.ceil((total * 3) / 4))
    return [
      { len, col: COLS - 2, dir: 1 },
      { len, col: 1, dir: -1 },
    ]
  }
  if (piece === 'swarm') {
    // No body at all: every segment is its own head, spread across the top.
    const n = Math.min(20, total)
    return Array.from({ length: n }, (_, h) => ({
      len: 1,
      col: Math.floor(((h + 1) * COLS) / (n + 1)),
      dir: 1 as const,
    }))
  }
  // One long body carrying the whole wave's segments and then some.
  return [{ len: Math.min(COLS - 1, total + 4), col: COLS - 2, dir: 1 }]
}
