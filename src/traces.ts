import type { RoomId } from './rooms'

export type Fragment = {
  id: string
  at: number
  phrase: string
}

export type Traces = Record<RoomId, Fragment[]>

export const EMPTY_TRACES: Traces = { 1: [], 2: [], 3: [] }

export function createFragment(phrase: string): Fragment {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, at: Date.now(), phrase }
}
