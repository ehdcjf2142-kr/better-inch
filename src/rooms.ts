import type { CSSProperties } from 'react'

export type RoomId = 1 | 2 | 3

export type Room = {
  id: RoomId
  gesture: string
  theme: {
    bg: string
    ink: string
    muted: string
    accent: string
    soft: string
    glow: string
  }
}

export const ROOMS: Room[] = [
  {
    id: 1,
    gesture: '톡',
    theme: {
      bg: '#faf7f0',
      ink: '#2a251e',
      muted: '#8a7f6e',
      accent: '#a8823a',
      soft: '#f1e6c8',
      glow: 'rgb(236 204 120 / 0.42)',
    },
  },
  {
    id: 2,
    gesture: '머묾',
    theme: {
      bg: '#f3f5f1',
      ink: '#1f2a24',
      muted: '#6f7d74',
      accent: '#3f7a5e',
      soft: '#dde8de',
      glow: 'rgb(140 190 158 / 0.4)',
    },
  },
  {
    id: 3,
    gesture: '밀기',
    theme: {
      bg: '#f2f5f9',
      ink: '#1c2433',
      muted: '#6b7689',
      accent: '#2f4f8f',
      soft: '#dbe3f0',
      glow: 'rgb(120 152 214 / 0.36)',
    },
  },
]

export function roomStyle(room: Room): CSSProperties {
  const t = room.theme
  return {
    '--room-bg': t.bg,
    '--room-ink': t.ink,
    '--room-muted': t.muted,
    '--room-accent': t.accent,
    '--room-soft': t.soft,
    '--room-glow': t.glow,
  } as CSSProperties
}
