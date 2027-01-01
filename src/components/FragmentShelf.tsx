import type { ComponentType } from 'react'
import { dayKey } from '../notes'
import type { Fragment } from '../traces'

const VISIBLE_LIMIT = 36

type Props = {
  fragments: Fragment[]
  Icon: ComponentType<{ variant: number; size?: number }>
  warmth?: number
}

export function FragmentShelf({ fragments, Icon, warmth = 0 }: Props) {
  const today = dayKey(Date.now())
  const hiddenCount = Math.max(fragments.length - VISIBLE_LIMIT, 0)
  const visible = fragments.slice(hiddenCount)
  const density = Math.min(fragments.length, 18)

  return (
    <div
      className="relative mx-auto flex min-h-16 w-full max-w-sm flex-col items-center justify-end"
      style={{ ['--pile' as string]: String(density) }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-8 bottom-0 h-10 rounded-full blur-xl"
        style={{
          background: 'var(--room-glow)',
          opacity: fragments.length === 0 ? 0 : 0.18 + Math.min(fragments.length, 20) * 0.025 + warmth * 0.08,
        }}
      />
      <div className="relative flex min-h-10 w-full flex-wrap items-end justify-center gap-1">
        {visible.map((fragment, i) => {
          const earlier = dayKey(fragment.at) < today
          return (
            <span
              key={fragment.id}
              className={`piece-in ${earlier ? 'opacity-40' : ''}`}
              style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
            >
              <Icon variant={hiddenCount + i} size={earlier ? 18 : 24} />
            </span>
          )
        })}
      </div>
    </div>
  )
}
