import { latestLine, WRITE_INVITE, dayKey } from '../notes'
import type { Room } from '../rooms'
import type { Fragment } from '../traces'

type Props = {
  room: Room
  memo: string
  fragments: Fragment[]
  tone?: 'room' | 'water'
}

export function RoomNote({ room, memo, fragments, tone = 'room' }: Props) {
  const line = latestLine(memo)
  const today = dayKey(Date.now())
  const earlier = fragments.filter((fragment) => dayKey(fragment.at) < today)
  const lastEarlier = earlier.at(-1)
  const returnText = lastEarlier
    ? lastEarlier.phrase && lastEarlier.phrase !== line
      ? lastEarlier.phrase
      : room.gesture
    : ''
  const showReturn = Boolean(lastEarlier)

  const lineClass =
    tone === 'water'
      ? 'font-serif text-[14px] leading-relaxed text-white/95 sm:text-[15px]'
      : line
        ? 'font-serif text-[15px] leading-relaxed text-(--room-ink)/90 sm:text-base'
        : 'text-sm text-(--room-muted)'

  const returnClass = tone === 'water' ? 'text-[11px] text-white/70' : 'text-[12px] leading-relaxed text-(--room-muted)'

  return (
    <div className="flex max-w-md flex-col items-center gap-1.5 text-center">
      {showReturn && <p className={returnClass}>지난번 · {returnText}</p>}
      <p className={lineClass}>{line || WRITE_INVITE}</p>
    </div>
  )
}
