import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { todayFragments, yesterdayLine } from '../../notes'
import type { Fragment } from '../../traces'
import { playSoftTick } from '../../utils/soundEngine'
import { DewFragmentIcon } from '../fragmentIcons'
import { FragmentShelf } from '../FragmentShelf'
import { QuietLine } from '../QuietLine'

const STAY_MS = 5000
const LIGHT_HOLD_MS = 700
const RING_R = 94
const RING_LENGTH = 2 * Math.PI * RING_R

type Props = {
  fragments: Fragment[]
  memo: string
  onGrow: () => void
  onWrite: (line: string) => void
}

export function GrowthRoom({ fragments, memo, onGrow, onWrite }: Props) {
  const [stay, setStay] = useState(0)
  const onGrowRef = useRef(onGrow)
  const stayStartRef = useRef(performance.now())
  const holdTimerRef = useRef<number | undefined>(undefined)
  const holdingRef = useRef(false)
  const rafRef = useRef(0)

  onGrowRef.current = onGrow

  const leaveTrace = (withSound: boolean) => {
    if (withSound) playSoftTick()
    onGrowRef.current()
    stayStartRef.current = performance.now()
    setStay(0)
  }

  useEffect(() => {
    const tick = (now: number) => {
      if (document.hidden) {
        stayStartRef.current = now
        setStay(0)
      } else {
        const progress = Math.min((now - stayStartRef.current) / STAY_MS, 1)
        setStay(progress)
        if (progress >= 1) leaveTrace(false)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(rafRef.current)
      window.clearTimeout(holdTimerRef.current)
    }
  }, [])

  const beginHold = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    holdingRef.current = true
    window.clearTimeout(holdTimerRef.current)
    holdTimerRef.current = window.setTimeout(() => {
      if (!holdingRef.current) return
      holdingRef.current = false
      leaveTrace(true)
    }, LIGHT_HOLD_MS)
  }

  const endHold = () => {
    holdingRef.current = false
    window.clearTimeout(holdTimerRef.current)
  }

  const todayCount = todayFragments(fragments).length
  const earlierCount = fragments.length - todayCount

  return (
    <section className="fade-rise flex w-full max-w-xl flex-col items-center text-center">
      <div className="relative mt-4 size-48 short:size-40">
        <div aria-hidden className="growth-halo absolute -inset-8 rounded-full" style={{ opacity: 0.5 + stay * 0.4 }} />

        <button
          type="button"
          aria-label="머묾"
          onPointerDown={beginHold}
          onPointerUp={endHold}
          onPointerLeave={endHold}
          onPointerCancel={endHold}
          onContextMenu={(e) => e.preventDefault()}
          className="relative size-full touch-none rounded-full select-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-(--room-accent)/40 focus-visible:outline-none"
        >
          <svg viewBox="0 0 200 200" className="absolute inset-0 size-full -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={RING_R} fill="none" stroke="currentColor" strokeWidth="1" className="text-(--room-accent)/15" />
            <circle
              cx="100"
              cy="100"
              r={RING_R}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={RING_LENGTH}
              strokeDashoffset={RING_LENGTH * (1 - stay)}
              className="stay-ring text-(--room-accent)"
              style={{ opacity: 0.35 + stay * 0.5 }}
            />
          </svg>

          <div className="absolute inset-3">
            <div className="size-full rounded-full bg-radial-[at_35%_30%] from-white/90 via-(--room-soft)/70 to-(--room-soft)/20 shadow-[inset_0_0_0_1px_rgb(63_122_94/0.12),0_20px_40px_-24px_rgb(63_122_94/0.5)]">
              <Bloom count={fragments.length} />
            </div>
          </div>
        </button>
      </div>

      <div className="mt-6 flex max-w-xs flex-wrap items-end justify-center gap-1" aria-hidden>
        {Array.from({ length: Math.min(earlierCount, 10) }, (_, i) => (
          <span key={`earlier-${i}`} className="inch-layer inch-layer-earlier" style={{ height: `${14 + (i % 5) * 3}px` }} />
        ))}
        {Array.from({ length: Math.min(todayCount, 18) }, (_, i) => (
          <span key={`today-${i}`} className="inch-layer" style={{ height: `${16 + (i % 6) * 3}px` }} />
        ))}
      </div>

      {fragments.length === 0 && <p className="mt-5 font-serif text-base text-(--room-muted)">머묾</p>}

      <div className="mt-6 w-full short:mt-4">
        <FragmentShelf fragments={fragments} Icon={DewFragmentIcon} />
      </div>

      {(fragments.length > 0 || memo.trim() || yesterdayLine(fragments)) && (
        <div className="mt-6">
          <QuietLine memo={memo} yesterday={yesterdayLine(fragments)} onChange={onWrite} />
        </div>
      )}
    </section>
  )
}

const GOLDEN_ANGLE = 137.508

function Bloom({ count }: { count: number }) {
  const leafCount = Math.min(count + 2, 28)
  const rayCount = Math.min(8 + count, 36)
  const gemR = Math.min(22 + Math.min(count, 12), 32)

  const hex = (r: number, i: number) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return [Math.cos(a) * r, Math.sin(a) * r] as const
  }
  const outer = Array.from({ length: 6 }, (_, i) => hex(gemR, i))
  const table = Array.from({ length: 6 }, (_, i) => hex(gemR * 0.5, i))
  const facetFills = ['#c9ead4', '#7fbf98', '#3f7a5e', '#2c5c45', '#5d9d7b', '#a6d8b8']

  return (
    <svg viewBox="-100 -100 200 200" className="size-full" aria-hidden>
      <defs>
        <radialGradient id="seed-fill" cx="0.38" cy="0.32" r="0.7">
          <stop offset="0" stopColor="#f3fbf5" />
          <stop offset="0.5" stopColor="#9fd0b1" />
          <stop offset="1" stopColor="#3f7a5e" />
        </radialGradient>
        <linearGradient id="leaf-fill" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#2f6b4f" />
          <stop offset="0.6" stopColor="#6fb38a" />
          <stop offset="1" stopColor="#d4eedc" />
        </linearGradient>
      </defs>

      {count === 0 ? (
        <g className="seed-breathe">
          <circle r="28" fill="url(#seed-fill)" />
          <ellipse cx="-9" cy="-10" rx="8" ry="5" fill="#ffffff" opacity="0.7" transform="rotate(-30 -8 -9)" />
        </g>
      ) : (
        <>
          <g className="bloom-rays">
            {Array.from({ length: rayCount }, (_, i) => {
              const a = (360 / rayCount) * i
              const len = 6 + (i % 3) * 4
              return (
                <line
                  key={i}
                  x1="0"
                  y1={-78}
                  x2="0"
                  y2={-78 - len}
                  stroke="#3f7a5e"
                  strokeWidth="1"
                  strokeLinecap="round"
                  opacity="0.35"
                  transform={`rotate(${a})`}
                />
              )
            })}
          </g>

          {Array.from({ length: leafCount }, (_, i) => {
            const len = 70 - (i % 4) * 6
            const w = 17 - (i % 3) * 2
            return (
              <g key={i} transform={`rotate(${i * GOLDEN_ANGLE})`}>
                <g className="leaf-unfurl" style={{ animationDelay: `${(i % 3) * 80}ms` }}>
                  <path
                    d={`M0 0 C ${w} ${-len * 0.25}, ${w} ${-len * 0.65}, 0 ${-len} C ${-w} ${-len * 0.65}, ${-w} ${-len * 0.25}, 0 0 Z`}
                    fill="url(#leaf-fill)"
                    opacity={0.55 + (i % 3) * 0.12}
                  />
                  <path d={`M0 -4 L0 ${-len + 6}`} stroke="#f4fbf6" strokeWidth="0.6" opacity="0.6" />
                </g>
              </g>
            )
          })}

          <g className="gem-bloom">
            {outer.map(([x, y], i) => {
              const [nx, ny] = outer[(i + 1) % 6]
              const [tx, ty] = table[i]
              const [tnx, tny] = table[(i + 1) % 6]
              return (
                <polygon
                  key={i}
                  points={`${x},${y} ${nx},${ny} ${tnx},${tny} ${tx},${ty}`}
                  fill={facetFills[i]}
                />
              )
            })}
            <polygon points={table.map(([x, y]) => `${x},${y}`).join(' ')} fill="#b8e2c7" />
            <polygon
              points={outer.map(([x, y]) => `${x},${y}`).join(' ')}
              fill="none"
              stroke="#f4fbf6"
              strokeWidth="0.8"
              opacity="0.7"
            />
            <circle cx={-gemR * 0.2} cy={-gemR * 0.25} r={gemR * 0.12} fill="#ffffff" opacity="0.8" />
          </g>
        </>
      )}
    </svg>
  )
}
