import type { ComponentType } from 'react'
import { dayKey } from '../notes'
import type { Fragment } from '../traces'

const VISIBLE_LIMIT = 28

type Props = {
  fragments: Fragment[]
  Icon: ComponentType<{ variant: number; size?: number }>
}

export function FragmentShelf({ fragments, Icon }: Props) {
  const today = dayKey(Date.now())
  const hiddenCount = Math.max(fragments.length - VISIBLE_LIMIT, 0)
  const visible = fragments.slice(hiddenCount)
  const fill = Math.min(fragments.length, 16)

  return (
    <div className="remainder-tray mx-auto flex min-h-[4.5rem] w-full max-w-sm flex-col items-center justify-end px-4 py-3">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-6 bottom-2 h-8 rounded-full blur-lg"
        style={{
          background: 'var(--room-glow)',
          opacity: fragments.length === 0 ? 0.08 : 0.22 + fill * 0.03,
        }}
      />
      <div className="relative flex min-h-11 w-full flex-wrap content-end items-end justify-center gap-1.5">
        {visible.map((fragment, i) => {
          const earlier = dayKey(fragment.at) < today
          return (
            <span
              key={fragment.id}
              className={`piece-in ${earlier ? 'opacity-45' : ''}`}
              style={{ animationDelay: `${Math.min(i, 8) * 24}ms` }}
            >
              <Icon variant={hiddenCount + i} size={earlier ? 20 : 26} />
            </span>
          )
        })}
      </div>
    </div>
  )
}
