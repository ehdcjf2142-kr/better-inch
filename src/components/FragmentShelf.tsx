import { useEffect, useRef, useState, type ComponentType } from 'react'
import type { Fragment } from '../traces'

const VISIBLE_LIMIT = 24

const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

type Props = {
  title: string
  emptyText: string
  fragments: Fragment[]
  Icon: ComponentType<{ variant: number }>
}

export function FragmentShelf({ title, emptyText, fragments, Icon }: Props) {
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [pinnedId, setPinnedId] = useState<string | null>(null)
  const shelfRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!pinnedId) return
    const onDown = (e: PointerEvent) => {
      if (!shelfRef.current?.contains(e.target as Node)) setPinnedId(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPinnedId(null)
    }
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [pinnedId])

  const hiddenCount = Math.max(fragments.length - VISIBLE_LIMIT, 0)
  const visible = fragments.slice(hiddenCount)
  const shownId = hoverId ?? pinnedId
  const shownFragment = shownId ? visible.find((f) => f.id === shownId) : undefined

  return (
    <div ref={shelfRef} className="mx-auto flex w-full max-w-md flex-col items-center gap-2.5 text-center">
      <p className="text-center text-[11px] tracking-[0.18em] text-(--room-muted)">
        {title} <span className="tabular-nums">· {fragments.length}</span>
      </p>

      <div className="relative flex w-full max-w-[24rem] flex-col items-center">
        {shownFragment && (
          <div
            role="tooltip"
            className="fade-rise pointer-events-none absolute bottom-full left-1/2 z-30 mb-2.5 w-[min(17.5rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-(--room-ink)/10 bg-white/92 px-4 py-3 text-left shadow-[0_12px_32px_-12px_rgb(0_0_0/0.25)] backdrop-blur-md [animation-duration:360ms]"
          >
            <p className="text-[10px] tracking-wider text-(--room-accent)">
              {timeFormat.format(shownFragment.at)}
            </p>
            {shownFragment.phrase && (
              <p className="mt-1 font-serif text-[13px] leading-relaxed text-(--room-ink)">
                {shownFragment.phrase}
              </p>
            )}
          </div>
        )}

        <div className="flex min-h-7 w-full flex-wrap items-center justify-center gap-1.5">
          {visible.length === 0 && <span className="text-xs text-(--room-muted)/80">{emptyText}</span>}
          {visible.map((fragment, i) => (
            <button
              key={fragment.id}
              type="button"
              onMouseEnter={() => setHoverId(fragment.id)}
              onMouseLeave={() => setHoverId(null)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHoverId(fragment.id)}
              onBlur={() => setHoverId(null)}
              onClick={() => setPinnedId((id) => (id === fragment.id ? null : fragment.id))}
              aria-label={`${timeFormat.format(fragment.at)}의 조각`}
              className="piece-in flex rounded-full p-0.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-(--room-accent)/45 focus-visible:outline-none"
            >
              <Icon variant={hiddenCount + i} />
            </button>
          ))}
        </div>

        {hiddenCount > 0 && (
          <p className="mt-1.5 text-[11px] tabular-nums text-(--room-muted)/75">
            이전 조각 {hiddenCount}개도 함께 보관 중
          </p>
        )}
      </div>
    </div>
  )
}
