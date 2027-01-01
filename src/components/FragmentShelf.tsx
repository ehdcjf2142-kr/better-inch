import type { ComponentType } from 'react'
import { earlierFragments, todayFragments } from '../notes'
import type { Fragment } from '../traces'

/** 작은 조각 5개가 조금 큰 조각 1개, 그 5개가 가장 큰 조각 1개. */
const SMALL = 16
const MEDIUM = 26
const LARGEST = 38

type Props = {
  fragments: Fragment[]
  Icon: ComponentType<{ variant: number; size?: number }>
}

function groups(count: number) {
  return {
    largest: Math.floor(count / 25),
    medium: Math.floor((count % 25) / 5),
    small: count % 5,
  }
}

function Pieces({
  count,
  Icon,
  earlier,
  start,
}: {
  count: number
  Icon: ComponentType<{ variant: number; size?: number }>
  earlier: boolean
  start: number
}) {
  const { largest, medium, small } = groups(count)
  const pieces = [
    ...Array.from({ length: largest }, (_, i) => ({ key: `l-${start}-${i}`, size: LARGEST, variant: start + i })),
    ...Array.from({ length: medium }, (_, i) => ({ key: `m-${start}-${i}`, size: MEDIUM, variant: start + largest + i })),
    ...Array.from({ length: small }, (_, i) => ({
      key: `s-${start}-${i}`,
      size: SMALL,
      variant: start + largest + medium + i,
    })),
  ]

  return pieces.map((piece, i) => (
    <span
      key={piece.key}
      className={`piece-in ${earlier ? 'opacity-45' : ''}`}
      style={{ animationDelay: `${Math.min(i, 8) * 24}ms` }}
    >
      <Icon variant={piece.variant} size={earlier ? Math.round(piece.size * 0.82) : piece.size} />
    </span>
  ))
}

export function FragmentShelf({ fragments, Icon }: Props) {
  const earlier = earlierFragments(fragments)
  const today = todayFragments(fragments)
  const fill = Math.min(today.length + earlier.length, 16)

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
        <Pieces count={earlier.length} Icon={Icon} earlier start={0} />
        <Pieces count={today.length} Icon={Icon} earlier={false} start={earlier.length} />
      </div>
    </div>
  )
}
