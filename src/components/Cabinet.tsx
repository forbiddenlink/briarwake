import type React from 'react'
import { useCallback } from 'react'
import { CELL, SCORE } from '../game/Constants'
import {
  drawFlea,
  drawSegment,
  drawSkitter,
  drawSpider,
  drawUFO,
  type VisualProfile,
} from '../game/ProceduralSprites'
import { BEZEL_X, BEZEL_Y, CAB_H, CAB_W, MARQUEE_H, PANEL_H } from '../layout'
import { fieldColor, sprite } from './panels/InfoPanels'
import { SpriteIcon } from './panels/SpriteIcon'
import { CABINET, DISPLAY_FONT, UI_FONT } from './ui'

const plank = `1px solid ${CABINET.edge}`

function Marquee({ glow }: { glow: boolean }) {
  return (
    <div
      style={{
        height: MARQUEE_H,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#1a0709',
        border: plank,
        borderRadius: '6px 6px 0 0',
        borderBottom: `3px solid ${CABINET.edge}`,
      }}
    >
      <span
        className={glow ? 'bw-marquee bw-marquee-pulse' : 'bw-marquee'}
        style={{
          fontFamily: DISPLAY_FONT,
          fontSize: 44,
          letterSpacing: 10,
          color: CABINET.amber,
          // Letter-spacing adds trailing space; pull the word back to centre.
          marginRight: -10,
        }}
      >
        BRIARWAKE
      </span>
    </div>
  )
}

// Round arcade buttons and a joystick glyph. Decorative: the real controls are
// the keyboard, mouse and touch inputs the game already has.
function ControlPanel() {
  const dot = (color: string): React.CSSProperties => ({
    width: 26,
    height: 26,
    borderRadius: '50%',
    background: color,
    boxShadow: '0 3px 0 #120406',
  })
  return (
    <div
      aria-hidden="true"
      style={{
        height: PANEL_H,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        padding: '0 70px',
        background: CABINET.edge,
        borderRadius: '0 0 6px 6px',
        borderTop: '3px solid #12040688',
      }}
    >
      <div style={dot(CABINET.amber)} />
      <svg width="34" height="40" viewBox="0 0 34 40" role="presentation">
        <rect x="6" y="32" width="22" height="6" rx="2" fill="#12040a" />
        <rect x="15" y="12" width="4" height="22" fill="#8a7a6a" />
        <circle cx="17" cy="9" r="8" fill={CABINET.magenta} />
      </svg>
      <div style={dot(CABINET.magenta)} />
    </div>
  )
}

interface CastEntry {
  name: string
  points: string
  note: string
  draw: (g: CanvasRenderingContext2D) => void
  label: string
}

function useCast(profile: VisualProfile): CastEntry[] {
  const head = useCallback(
    (g: CanvasRenderingContext2D) =>
      sprite(g, `seg:${profile}:h:0`, 15, 15.5, () => drawSegment(g, 7, 7, true, profile)),
    [profile]
  )
  const orrin = useCallback(
    (g: CanvasRenderingContext2D) =>
      sprite(g, 'weaver:1', 15, 15, () => drawSpider(g, 4, 6, CELL * 1.4, CELL * 1.15)),
    []
  )
  const mizzle = useCallback(
    (g: CanvasRenderingContext2D) =>
      sprite(g, 'dripper:0', 15, 14, () => drawFlea(g, 5, 5, CELL * 1.25, CELL * 1.25)),
    []
  )
  const tamsin = useCallback(
    (g: CanvasRenderingContext2D) =>
      sprite(g, 'skitter:1', 16, 15, () => drawSkitter(g, 3, 6, CELL * 1.5, CELL * 1.1)),
    []
  )
  const ufo = useCallback(
    (g: CanvasRenderingContext2D) =>
      sprite(g, 'ufo:0', 15, 14, () => drawUFO(g, 3, 7, CELL * 1.5, CELL)),
    []
  )
  return [
    {
      name: 'Wick, head',
      points: String(SCORE.HEAD),
      note: 'Splits when shot',
      draw: head,
      label: 'Thornworm head',
    },
    {
      name: 'Orrin',
      points: `up to ${SCORE.WEAVER_NEAR.toLocaleString()}`,
      note: 'Closer is worth more',
      draw: orrin,
      label: 'Orrin the Weaver',
    },
    {
      name: 'Mizzle',
      points: String(SCORE.FLEA),
      note: 'Drops and plants mushrooms',
      draw: mizzle,
      label: 'Mizzle the Dripper',
    },
    {
      name: 'Tamsin',
      points: SCORE.SKITTER.toLocaleString(),
      note: 'Poisons what he touches',
      draw: tamsin,
      label: 'Tamsin the Skitter',
    },
    {
      name: 'Spaceship',
      points: `${SCORE.SPACESHIP_MIN} to ${SCORE.SPACESHIP_MAX.toLocaleString()}`,
      note: 'Hard to hit',
      draw: ufo,
      label: 'Spaceship',
    },
  ]
}

// The printed card taped beside a real cabinet: scoring at a glance. Values come
// from the same SCORE table and sprite code the Meet the Vermin panel uses.
export function InstructionCard({ profile }: { profile: VisualProfile }) {
  const cast = useCast(profile)
  return (
    <aside
      aria-label="Scoring card"
      style={{
        width: 236,
        boxSizing: 'border-box',
        padding: '16px 14px',
        background: CABINET.card,
        color: CABINET.cardInk,
        border: `2px solid ${CABINET.edge}`,
        outline: `2px dashed ${CABINET.magenta}`,
        outlineOffset: -8,
        fontFamily: UI_FONT,
        fontSize: 14,
        lineHeight: 1.3,
        alignSelf: 'center',
        order: -1,
      }}
    >
      <h2
        style={{
          margin: '0 0 4px',
          fontFamily: DISPLAY_FONT,
          fontSize: 22,
          letterSpacing: 2,
          textAlign: 'center',
        }}
      >
        HOW TO SCORE
      </h2>
      <p style={{ margin: '0 0 10px', textAlign: 'center', fontSize: 13 }}>
        Shoot the thornworm. Shoot everything else too.
      </p>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {cast.map((c) => (
          <li
            key={c.name}
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'center',
              padding: '6px 0',
              borderTop: `1px solid ${CABINET.cardInk}33`,
            }}
          >
            <SpriteIcon
              size={30}
              zoom={1.2}
              draw={c.draw}
              background={fieldColor(profile)}
              label={c.label}
            />
            <div>
              <div style={{ fontWeight: 700 }}>
                {c.name} <span style={{ color: '#8a2a5e' }}>{c.points}</span>
              </div>
              <div style={{ fontSize: 13 }}>{c.note}</div>
            </div>
          </li>
        ))}
      </ul>
      <p
        style={{
          margin: '10px 0 0',
          fontSize: 13,
          borderTop: `1px solid ${CABINET.cardInk}33`,
          paddingTop: 8,
        }}
      >
        Mushrooms score {SCORE.MUSHROOM_HIT} a hit, {SCORE.POISON_MUSHROOM_HIT} when poisoned. Full
        list under Meet the Vermin.
      </p>
    </aside>
  )
}

interface CabinetProps {
  screen: React.ReactNode
  card: boolean
  profile: VisualProfile
  glow: boolean
}

// Marquee, screen bezel and control panel, with the card to the left when there
// is room. The screen node is the untouched game view.
export function Cabinet({ screen, card, profile, glow }: CabinetProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 22 }}>
      <div style={{ width: CAB_W, height: CAB_H, flex: '0 0 auto' }}>
        <Marquee glow={glow} />
        <div
          style={{
            padding: `${BEZEL_Y}px ${BEZEL_X}px`,
            background: CABINET.body,
            borderLeft: plank,
            borderRight: plank,
          }}
        >
          {screen}
        </div>
        <ControlPanel />
      </div>
      {/* After the cabinet in the DOM so the game canvas stays the first canvas; shown on the left. */}
      {card ? <InstructionCard profile={profile} /> : null}
    </div>
  )
}
