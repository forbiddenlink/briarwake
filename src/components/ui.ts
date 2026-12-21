import type React from 'react'

// One text face and one display face for every menu and panel.
export const UI_FONT =
  '"Share Tech Mono", "SF Mono", Menlo, Consolas, "Lucida Console", "Courier New", monospace'
export const DISPLAY_FONT = '"IM Fell English SC", "Times New Roman", Georgia, serif'

// Cabinet palette. The screen interior keeps the game's own colours.
export const CABINET = {
  body: '#2a0c10',
  edge: '#4a1a20',
  amber: '#f2a93b',
  magenta: '#c2418f',
  moss: '#6b8e3a',
  card: '#efe3c8',
  cardInk: '#2a0c10',
} as const

export const COLORS = {
  text: '#d6eef4',
  dim: '#9fb8c2',
  gold: '#f0b555',
  cyan: '#78e6f6',
  panel: 'rgba(22, 6, 9, 0.96)',
  line: '#6a3a36',
} as const

// The phone field is drawn at about 0.66 scale, which shrinks a 36px button to
// 24px on screen. Grow the logical height so the on-screen target stays >= 32px.
export function tapMinHeight(scale: number): number {
  return scale >= 1 ? 0 : Math.ceil(32 / scale)
}

export type Accent = 'classic' | 'x'

export function buttonStyle(selected: boolean, accent: Accent, scale = 1): React.CSSProperties {
  const edge = accent === 'classic' ? CABINET.amber : CABINET.moss
  return {
    font: 'inherit',
    boxSizing: 'border-box',
    cursor: 'pointer',
    padding: '6px 18px',
    minHeight: tapMinHeight(scale),
    margin: '3px 0',
    minWidth: 250,
    border: '2px solid',
    borderRadius: 1,
    background: selected
      ? accent === 'classic'
        ? 'rgba(242, 169, 59, 0.2)'
        : 'rgba(107, 142, 58, 0.3)'
      : 'rgba(0,0,0,0.42)',
    borderColor: selected ? edge : COLORS.line,
    color: selected ? '#f5fdff' : COLORS.text,
    letterSpacing: '0.5px',
  }
}
