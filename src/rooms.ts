import type { CSSProperties } from 'react'

export type RoomId = 1 | 2 | 3

export type Room = {
  id: RoomId
  tabLabel: string
  keyword: string
  gesture: string
  title: string
  description: string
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
    tabLabel: '내일의 기대감',
    keyword: 'Anticipation',
    gesture: '톡 누르기',
    title: '내일, 작은 행운이 도착합니다',
    description: '손끝으로 한 번 톡. 내일을 기다리는 마음을 오늘 심어 둡니다.',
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
    tabLabel: '삶의 축적감',
    keyword: 'Accumulation',
    gesture: '1.5초 꾹 누르기',
    title: '오늘의 한 뼘이 쌓여 갑니다',
    description: '1.5초 동안 꾹 머무는 사이, 삶의 결이 조금씩 단단해집니다.',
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
    tabLabel: '지금의 해방감',
    keyword: 'Release',
    gesture: '옆으로 스윽 밀기',
    title: '마음의 짐을 옆으로 밀어 둡니다',
    description: '옆으로 스윽. 밀어내는 순간, 지금 이 자리가 한결 가벼워집니다.',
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
