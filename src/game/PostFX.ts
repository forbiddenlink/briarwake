import type { BackgroundTheme } from './BackgroundEffects'

// Per-theme lighting palette for the modern look. `accent` tints the HUD and
// banners, `ambient` is the colour the field edges fall off to, `glow` is the
// bloom tint for the light carried by the player.
export interface ThemeLook {
  accent: string
  accentSoft: string
  ambient: string
  glow: string
}

export const THEME_LOOK: Record<BackgroundTheme, ThemeLook> = {
  field: {
    accent: '#ffb347',
    accentSoft: 'rgba(255,179,71,0.18)',
    ambient: '22,14,6',
    glow: '255,196,120',
  },
  desert: {
    accent: '#ff8a5c',
    accentSoft: 'rgba(255,138,92,0.18)',
    ambient: '30,10,6',
    glow: '255,170,120',
  },
  ocean: {
    accent: '#5ce1ff',
    accentSoft: 'rgba(92,225,255,0.18)',
    ambient: '2,14,30',
    glow: '140,220,255',
  },
  neon: {
    accent: '#ff5cf0',
    accentSoft: 'rgba(255,92,240,0.18)',
    ambient: '18,4,30',
    glow: '255,140,250',
  },
  cosmic: {
    accent: '#9d8cff',
    accentSoft: 'rgba(157,140,255,0.18)',
    ambient: '6,4,26',
    glow: '180,170,255',
  },
  toxic: {
    accent: '#9dff5c',
    accentSoft: 'rgba(157,255,92,0.18)',
    ambient: '6,22,4',
    glow: '190,255,140',
  },
}

// A small light source for the bloom pass, in field units.
export interface Emitter {
  x: number
  y: number
  r: number
  color: string // "r,g,b"
  a: number
}

// Screen-space lighting for the field: colour grade, vignette, a pool of light
// around the player and an additive bloom from emissive objects. Draw-only and
// deterministic: it reads positions and time, never the RNG.
export class PostFX {
  private vignette: HTMLCanvasElement | null = null
  private vignetteKey = ''
  private emitters: Emitter[] = []

  clear() {
    this.emitters.length = 0
  }

  emit(x: number, y: number, r: number, color: string, a: number) {
    if (this.emitters.length < 400) this.emitters.push({ x, y, r, color, a })
  }

  // Darken and tint the ground toward the theme's ambient tone, so sprites
  // drawn after it read as lit objects. Call before drawing sprites.
  drawGrade(g: CanvasRenderingContext2D, w: number, h: number, theme: BackgroundTheme) {
    const look = THEME_LOOK[theme]
    g.save()
    g.globalCompositeOperation = 'multiply'
    // A lit pool over the player's half of the field, falling off to the
    // theme's ambient tone at the edges: depth instead of a flat grey wash.
    const r = Math.hypot(w, h) * 0.62
    const grade = g.createRadialGradient(w * 0.5, h * 0.62, r * 0.12, w * 0.5, h * 0.62, r)
    grade.addColorStop(0, 'rgba(150,138,130,0.5)')
    grade.addColorStop(0.55, 'rgba(84,74,78,0.66)')
    grade.addColorStop(1, `rgba(${look.ambient},0.9)`)
    g.fillStyle = grade
    g.fillRect(0, 0, w, h)
    g.restore()
  }

  // A soft contact shadow under a grounded sprite, so it sits on the field
  // instead of floating over it. One cached sprite, blitted per cell.
  private shadow: HTMLCanvasElement | null = null
  drawContactShadow(g: CanvasRenderingContext2D, cx: number, by: number, w: number) {
    if (!this.shadow) {
      const c = document.createElement('canvas')
      c.width = 32
      c.height = 12
      const sg = c.getContext('2d')
      if (!sg) return
      const rg = sg.createRadialGradient(16, 6, 0, 16, 6, 16)
      rg.addColorStop(0, 'rgba(0,0,0,0.7)')
      rg.addColorStop(1, 'rgba(0,0,0,0)')
      sg.setTransform(1, 0, 0, 0.375, 0, 3.75)
      sg.fillStyle = rg
      sg.fillRect(0, 0, 32, 32)
      this.shadow = c
    }
    g.drawImage(this.shadow, cx - w / 2, by - w * 0.19, w, w * 0.375)
  }

  // Additive bloom from the emitters and the player's light, then the vignette.
  // Call after sprites and particles, before UI text.
  drawGlow(
    g: CanvasRenderingContext2D,
    w: number,
    h: number,
    theme: BackgroundTheme,
    player: { x: number; y: number } | null
  ) {
    const look = THEME_LOOK[theme]
    g.save()
    g.globalCompositeOperation = 'lighter'
    if (player) {
      const pr = g.createRadialGradient(player.x, player.y, 0, player.x, player.y, 110)
      pr.addColorStop(0, `rgba(${look.glow},0.2)`)
      pr.addColorStop(0.5, `rgba(${look.glow},0.05)`)
      pr.addColorStop(1, `rgba(${look.glow},0)`)
      g.fillStyle = pr
      g.fillRect(player.x - 110, player.y - 110, 220, 220)
    }
    for (const e of this.emitters) {
      const rg = g.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r)
      rg.addColorStop(0, `rgba(${e.color},${e.a})`)
      rg.addColorStop(1, `rgba(${e.color},0)`)
      g.fillStyle = rg
      g.fillRect(e.x - e.r, e.y - e.r, e.r * 2, e.r * 2)
    }
    g.restore()

    const key = `${w}x${h}:${theme}`
    if (this.vignetteKey !== key) {
      this.vignette = buildVignette(w, h, look.ambient)
      this.vignetteKey = key
    }
    if (this.vignette) g.drawImage(this.vignette, 0, 0, w, h)
  }
}

function buildVignette(w: number, h: number, ambient: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  const t = c.getContext('2d')
  if (!t) return c
  const v = t.createRadialGradient(
    w / 2,
    h * 0.55,
    Math.min(w, h) * 0.3,
    w / 2,
    h * 0.55,
    Math.max(w, h) * 0.75
  )
  v.addColorStop(0, `rgba(${ambient},0)`)
  v.addColorStop(1, `rgba(${ambient},0.7)`)
  t.fillStyle = v
  t.fillRect(0, 0, w, h)
  return c
}
