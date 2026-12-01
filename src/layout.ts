// Viewport layout math. Pure, so it can be unit tested without a DOM.

export const GAME_W = 800
export const GAME_H = 592
// The playfield is square: the right-hand 208px of the canvas is the score panel.
export const FIELD_PX = 592
// Arcade cabinet around the screen: marquee above, control panel below.
export const MARQUEE_H = 64
export const PANEL_H = 58
export const BEZEL_X = 14
export const BEZEL_Y = 10
export const CAB_W = GAME_W + BEZEL_X * 2
export const CAB_H = MARQUEE_H + BEZEL_Y * 2 + GAME_H + PANEL_H
// The instruction card sits to the left of the cabinet on wide desktops.
export const CARD_W = 236
export const CARD_GAP = 22
const CARD_MIN_VW = 1000
const MARGIN = 12
const MARGIN_SMALL = 6
// Height of the DOM score strip shown above the field on portrait phones.
export const HUD_H = 40

export type LayoutKind = 'desktop' | 'landscape-phone' | 'portrait-phone'

export interface Layout {
  kind: LayoutKind
  scale: number
  // CSS px of the game viewport after scaling (what the player sees).
  viewW: number
  viewH: number
  // True when the instruction card is shown beside the cabinet.
  card: boolean
}

const clampScale = (s: number) => Math.max(0.3, Math.min(3, s))

export function layoutKind(vw: number, vh: number): LayoutKind {
  if (vw < 600 && vh >= vw) return 'portrait-phone'
  if (vh < 500 && vw > vh) return 'landscape-phone'
  return 'desktop'
}

export function computeLayout(vw: number, vh: number): Layout {
  const kind = layoutKind(vw, vh)
  if (kind === 'portrait-phone') {
    // Only the square field is shown, edge to edge; the strip sits above it.
    const s = clampScale(Math.min(vw / FIELD_PX, (vh - HUD_H) / FIELD_PX))
    return { kind, scale: s, viewW: FIELD_PX * s, viewH: FIELD_PX * s, card: false }
  }
  if (kind === 'landscape-phone') {
    // No window chrome: field plus side panel fill the short screen.
    const s = clampScale(Math.min(vw / GAME_W, vh / GAME_H))
    return { kind, scale: s, viewW: GAME_W * s, viewH: GAME_H * s, card: false }
  }
  const margin = vw < 600 ? MARGIN_SMALL : MARGIN
  const card = vw >= CARD_MIN_VW
  const w = card ? CARD_W + CARD_GAP + CAB_W : CAB_W
  const s = clampScale(Math.min((vw - margin * 2) / w, (vh - margin * 2) / CAB_H))
  return { kind, scale: s, viewW: w * s, viewH: CAB_H * s, card }
}
