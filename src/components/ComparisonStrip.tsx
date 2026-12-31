import { useState } from 'react'
import { Sparkle } from 'lucide-react'
import { latestLine, memoKey, type Memos } from '../notes'
import { ROOMS, type RoomId } from '../rooms'
import type { Traces } from '../traces'

type Props = {
  activeRoom: RoomId
  traces: Traces
  memos: Memos
  onSelectRoom: (id: RoomId) => void
  suppressed?: boolean
}

export function ComparisonStrip({ activeRoom, traces, memos, onSelectRoom, suppressed = false }: Props) {
  const [previewId, setPreviewId] = useState<RoomId | null>(null)

  const counts = ROOMS.map((room) => traces[room.id].length)
  const max = Math.max(...counts)
  const leader = max > 0 && counts.filter((c) => c === max).length === 1 ? ROOMS[counts.indexOf(max)].id : null

  const activePreviewId = suppressed ? null : previewId
  const previewRoom = ROOMS.find((r) => r.id === activePreviewId)
  const previewLine = activePreviewId ? latestLine(memos[memoKey(activePreviewId)]) : ''
  const previewGesture = previewRoom?.gesture

  return (
    <div className="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-fit flex-col items-center sm:bottom-6">
      {previewRoom && (
        <div
          role="tooltip"
          className="fade-rise pointer-events-none absolute bottom-full left-1/2 mb-2.5 w-[min(19.5rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-(--room-ink)/10 bg-white/92 px-4 py-3 text-center shadow-[0_12px_32px_-12px_rgb(0_0_0/0.25)] backdrop-blur-md [animation-duration:380ms]"
        >
          <p className="text-[10px] tracking-wider text-(--room-accent)">
            {previewRoom.id}번 · {previewRoom.tabLabel} · 마지막으로 남긴 줄
          </p>
          <p className="mt-1 font-serif text-[13px] leading-relaxed text-(--room-ink)">
            {previewLine || (traces[previewRoom.id].length > 0 ? previewGesture : '아직 남긴 줄이 없습니다')}
          </p>
        </div>
      )}

      <nav
        aria-label="실험 비교"
        className="flex max-w-full overflow-x-auto rounded-full border border-(--room-ink)/10 bg-white/60 p-1 text-xs shadow-[0_8px_30px_-12px_rgb(0_0_0/0.12)] backdrop-blur-md [scrollbar-width:none]"
      >
        {ROOMS.map((room) => {
          const active = room.id === activeRoom
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setPreviewId(room.id)}
              onPointerLeave={() => setPreviewId(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setPreviewId(room.id)}
              onBlur={() => setPreviewId(null)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 whitespace-nowrap transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-2 sm:px-4 ${
                active ? 'bg-(--room-soft) text-(--room-ink)' : 'text-(--room-muted) hover:text-(--room-ink)'
              }`}
            >
              <span className="font-serif text-(--room-accent)">{room.id}</span>
              <span>{room.gesture}</span>
              <span className="tabular-nums text-(--room-muted)">· {traces[room.id].length}회</span>
              {leader === room.id && (
                <Sparkle
                  size={10}
                  strokeWidth={1.5}
                  fill="currentColor"
                  aria-label="가장 많이 경험한 방"
                  className="-ml-0.5 text-(--room-accent)/80"
                />
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}
