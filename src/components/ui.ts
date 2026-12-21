import type React from 'react'

// One text face and one display face for every menu and panel.
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
export const DISPLAY_FONT = UI_FONT

export const COLORS = {
  text: '#d6eef4',
  dim: '#9fb8c2',
  gold: '#f0b555',
  cyan: '#78e6f6',
  panel: 'rgba(10, 13, 19, 0.94)',
  line: 'rgba(255, 255, 255, 0.12)',
} as const

export type Accent = 'classic' | 'x'

export function buttonStyle(selected: boolean, accent: Accent): React.CSSProperties {
  const edge = accent === 'classic' ? '#f17159' : '#4bd9ef'
  return {
    font: 'inherit',
    boxSizing: 'border-box',
    cursor: 'pointer',
    padding: '9px 20px',
    margin: '4px 0',
    minWidth: 250,
    border: '1px solid',
    borderRadius: 12,
    background: selected
      ? accent === 'classic'
        ? 'rgba(241, 113, 89, 0.2)'
        : 'rgba(75, 217, 239, 0.18)'
      : 'rgba(12, 15, 22, 0.62)',
    borderColor: selected ? edge : COLORS.line,
    boxShadow: selected
      ? `0 0 24px ${edge}55, inset 0 1px 0 rgba(255,255,255,0.08)`
      : 'inset 0 1px 0 rgba(255,255,255,0.05)',
    backdropFilter: 'blur(8px)',
    color: selected ? '#ffffff' : COLORS.text,
    fontWeight: 600,
    fontSize: 15,
    letterSpacing: '1.5px',
    transition: 'background 120ms, border-color 120ms, box-shadow 160ms',
  }
}
