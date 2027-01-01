import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { todayFragments, yesterdayLine } from '../../notes'
import type { Fragment } from '../../traces'
import { playHoldComplete } from '../../utils/soundEngine'
import { DewFragmentIcon } from '../fragmentIcons'
import { FragmentShelf } from '../FragmentShelf'
import { QuietLine } from '../QuietLine'

const HOLD_MS = 1500
const RING_R = 94
const RING_LENGTH = 2 * Math.PI * RING_R

type HoldSource = 'pointer' | 'keyboard'

type Props = {
  fragments: Fragment[]
  memo: string
  onGrow: () => void
  onWrite: (line: string) => void
}

export function GrowthRoom({ fragments, memo, onGrow, onWrite }: Props) {
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const [settling, setSettling] = useState(false)
  const holdingRef = useRef(false)
  const holdSourceRef = useRef<HoldSource | null>(null)
  const holdKeyRef = useRef<string | null>(null)
  const rafRef = useRef(0)
  const resetTimerRef = useRef<number | undefined>(undefined)
  const nudgeTimerRef = useRef<number | undefined>(undefined)
  const orbRef = useRef<HTMLDivElement>(null)
  const orbAnimRef = useRef<Animation | null>(null)

  useEffect(() => {
    const cancelOnBlur = () => {
      if (!holdingRef.current) return
      holdingRef.current = false
      holdSourceRef.current = null
      holdKeyRef.current = null
      cancelAnimationFrame(rafRef.current)
      setHolding(false)
      setProgress(0)
    }

    window.addEventListener('blur', cancelOnBlur)
    return () => {
      window.removeEventListener('blur', cancelOnBlur)
      holdingRef.current = false
      holdSourceRef.current = null
      holdKeyRef.current = null
      cancelAnimationFrame(rafRef.current)
      window.clearTimeout(resetTimerRef.current)
      window.clearTimeout(nudgeTimerRef.current)
      orbAnimRef.current?.cancel()
    }
  }, [])

  const complete = () => {
    if (!holdingRef.current) return
    holdingRef.current = false
    holdSourceRef.current = null
    holdKeyRef.current = null
    cancelAnimationFrame(rafRef.current)
    setHolding(false)
    playHoldComplete()
    onGrow()

    orbAnimRef.current?.cancel()
    orbAnimRef.current =
      orbRef.current?.animate(
        [{ transform: 'scale(1.1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
        { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      ) ?? null

    window.clearTimeout(resetTimerRef.current)
    resetTimerRef.current = window.setTimeout(() => setProgress(0), 500)
  }

  const startHold = (source: HoldSource, key?: string) => {
    if (holdingRef.current) return
    window.clearTimeout(resetTimerRef.current)
    window.clearTimeout(nudgeTimerRef.current)
    holdingRef.current = true
    holdSourceRef.current = source
    holdKeyRef.current = key ?? null
    setHolding(true)
    setSettling(false)
    setProgress(0)

    const start = performance.now()
    const tick = (now: number) => {
      if (!holdingRef.current) return
      const p = Math.min((now - start) / HOLD_MS, 1)
      setProgress(p)
      if (p >= 1) complete()
      else rafRef.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(tick)
  }

  const cancelHold = (showSettle: boolean) => {
    if (!holdingRef.current) return
    holdingRef.current = false
    holdSourceRef.current = null
    holdKeyRef.current = null
    cancelAnimationFrame(rafRef.current)
    setHolding(false)
    setProgress(0)

    if (showSettle) {
      setSettling(true)
      window.clearTimeout(nudgeTimerRef.current)
      nudgeTimerRef.current = window.setTimeout(() => setSettling(false), 700)
    }
  }

  const beginPointer = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    startHold('pointer')
  }

  const releasePointer = (showNudge: boolean) => {
    if (holdSourceRef.current !== 'pointer') return
    cancelHold(showNudge)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (e.repeat) return
    startHold('keyboard', e.key)
  }

  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (holdSourceRef.current !== 'keyboard' || e.key !== holdKeyRef.current) return
    e.preventDefault()
    cancelHold(true)
  }

  const onBlur = () => {
    if (holdSourceRef.current === 'keyboard') cancelHold(false)
  }

  const settle = holding ? 'none' : 'all 700ms cubic-bezier(0.22, 1, 0.36, 1)'
  const todayCount = todayFragments(fragments).length
  const earlierCount = fragments.length - todayCount
  const stackToday = Math.min(todayCount, 8)
  const stackEarlier = Math.min(earlierCount, 6)

  return (
    <section className="fade-rise flex w-full max-w-xl flex-col items-center text-center">
      <div className="relative mt-4 size-48 short:size-40">
        <div
          aria-hidden
          className="growth-halo absolute -inset-8 rounded-full"
          style={{ opacity: 0.55 + progress * 0.45, transition: settle }}
        />

        <button
          type="button"
          aria-label="머묾"
          onPointerDown={beginPointer}
          onPointerUp={() => releasePointer(true)}
          onPointerLeave={() => releasePointer(true)}
          onPointerCancel={() => releasePointer(false)}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onBlur={onBlur}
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
              strokeDashoffset={RING_LENGTH * (1 - progress)}
              className="text-(--room-accent)"
              style={{ transition: settle, opacity: progress > 0 ? 1 : 0 }}
            />
          </svg>

          <div ref={orbRef} className="absolute inset-3">
            <div
              className="size-full rounded-full bg-radial-[at_35%_30%] from-white/90 via-(--room-soft)/70 to-(--room-soft)/20 shadow-[inset_0_0_0_1px_rgb(63_122_94/0.12),0_20px_40px_-24px_rgb(63_122_94/0.5)]"
              style={{ transform: `scale(${1 + progress * 0.1})`, transition: settle }}
            >
              <Bloom count={fragments.length} />
            </div>
          </div>
        </button>
      </div>

      <div className="mt-7 flex items-end justify-center gap-1.5" aria-hidden>
        {Array.from({ length: stackEarlier }, (_, i) => (
          <span
            key={`earlier-${i}`}
            className="inch-layer inch-layer-earlier"
            style={{ height: `${16 + i * 5}px` }}
          />
        ))}
        {Array.from({ length: stackToday }, (_, i) => (
          <span
            key={`today-${i}`}
            className="inch-layer"
            style={{ height: `${20 + i * 6}px` }}
          />
        ))}
        {(holding || settling) && (
          <span
            className={`inch-layer inch-layer-rising ${settling ? 'inch-layer-settle' : ''}`}
            style={{ height: `${Math.max(10, progress * 52)}px`, opacity: settling ? 0.25 : 0.45 + progress * 0.55 }}
          />
        )}
      </div>

      {fragments.length === 0 && !holding && (
        <p className="mt-5 font-serif text-base text-(--room-muted)">머묾</p>
      )}

      <div className="mt-7 w-full short:mt-4">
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

/** 체험이 쌓일수록 잎과 광채 결이 늘어나는 에메랄드 꽃. 0회일 때는 빛방울 씨앗. */
function Bloom({ count }: { count: number }) {
  const leafCount = Math.min(count + 2, 16)
  const rayCount = Math.min(8 + count * 2, 40)
  const gemR = Math.min(22 + count, 32)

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
