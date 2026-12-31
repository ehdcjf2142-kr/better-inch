import type { RoomId } from './rooms'

export type MemoKey = 'room1' | 'room2' | 'room3' | 'overall'

export type Memos = Record<MemoKey, string>

export const EMPTY_MEMOS: Memos = { room1: '', room2: '', room3: '', overall: '' }

export const WRITE_INVITE = '메모에 한 줄을 적어 두세요.'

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
