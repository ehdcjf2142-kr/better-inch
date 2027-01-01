import type { RoomId } from './rooms'
import type { Fragment } from './traces'

export type MemoKey = 'room1' | 'room2' | 'room3' | 'overall'

export type Memos = Record<MemoKey, string>

export const EMPTY_MEMOS: Memos = { room1: '', room2: '', room3: '', overall: '' }

export function memoKey(id: RoomId): MemoKey {
  return `room${id}`
}

/** 메모에서 비어 있지 않은 마지막 줄. 없으면 빈 문자열. */
export function latestLine(memo: string): string {
  const lines = memo
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  return lines.at(-1) ?? ''
}

export function dayKey(at: number): string {
  const date = new Date(at)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function earlierFragments(fragments: Fragment[], now = Date.now()): Fragment[] {
  const today = dayKey(now)
  return fragments.filter((fragment) => dayKey(fragment.at) < today)
}

export function todayFragments(fragments: Fragment[], now = Date.now()): Fragment[] {
  const today = dayKey(now)
  return fragments.filter((fragment) => dayKey(fragment.at) === today)
}

/** 어제 이전에 남긴 마지막 줄. 오늘 줄이 없을 때만 조용히 남긴다. */
export function yesterdayLine(fragments: Fragment[], now = Date.now()): string {
  const last = earlierFragments(fragments, now).at(-1)
  return last?.phrase?.trim() ?? ''
}
