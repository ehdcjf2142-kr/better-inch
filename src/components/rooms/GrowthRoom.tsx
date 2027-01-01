import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { stayLineAt } from '../../adviceLines'
import { todayFragments, yesterdayLine } from '../../notes'
import type { Fragment } from '../../traces'
import { playSoftTick, startStayWater } from '../../utils/soundEngine'
import { speakQuietly } from '../../utils/speakLine'
import { AdviceStack } from '../AdviceStack'
import { QuietLine } from '../QuietLine'

const STAY_MS = 5000
const HOLD_MS = 5000
const RING_R = 94
const RING_LENGTH = 2 * Math.PI * RING_R

type Props = {
  fragments: Fragment[]
  memo: string
  soundOn: boolean
  onGrow: (phrase: string) => void
  onWrite: (line: string) => void
}

export function GrowthRoom({ fragments, memo, soundOn, onGrow, onWrite }: Props) {
  const [stay, setStay] = useState(0)
  const onGrowRef = useRef(onGrow)
  const fragmentsRef = useRef(fragments)
  const stayStartRef = useRef(performance.now())
  const holdStartRef = useRef<number | null>(null)
  const holdingRef = useRef(false)
  const rafRef = useRef(0)
  const [settled, setSettled] = useState(false)

  onGrowRef.current = onGrow
  fragmentsRef.current = fragments

  const adviceCount = fragments.filter((fragment) => fragment.phrase.trim()).length
  const cycle = adviceCount % 5
  const bloom = settled ? 1 : Math.min((cycle + stay) / 5, 1)

  const leaveTrace = (withSound: boolean) => {
    if (withSound) playSoftTick()
    const phrase = stayLineAt(fragmentsRef.current.filter((fragment) => fragment.phrase.trim()).length)
    onGrowRef.current(phrase)
    speakQuietly(phrase)
    const nextCount = fragmentsRef.current.filter((fragment) => fragment.phrase.trim()).length + 1
    if (nextCount % 5 === 0) {
      setSettled(true)
      window.setTimeout(() => setSettled(false), 900)
    }
    stayStartRef.current = performance.now()
    holdStartRef.current = holdingRef.current ? performance.now() : null
    setStay(0)
  }

  useEffect(() => {
    if (!soundOn) return
    const water = startStayWater()
    return () => water?.stop()
  }, [soundOn])

  useEffect(() => {
    const tick = (now: number) => {
      if (document.hidden) {
        stayStartRef.current = now
        holdStartRef.current = null
        holdingRef.current = false
        setStay(0)
      } else if (holdingRef.current && holdStartRef.current !== null) {
        const progress = Math.min((now - holdStartRef.current) / HOLD_MS, 1)
        setStay(progress)
        if (progress >= 1) {
          holdingRef.current = false
          holdStartRef.current = null
          leaveTrace(true)
        }
      } else {
        const progress = Math.min((now - stayStartRef.current) / STAY_MS, 1)
        setStay(progress)
        if (progress >= 1) leaveTrace(false)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const beginHold = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    holdingRef.current = true
    holdStartRef.current = performance.now()
    setStay(0)
  }

  const endHold = () => {
    if (!holdingRef.current) return
    holdingRef.current = false
    holdStartRef.current = null
    stayStartRef.current = performance.now()
    setStay(0)
  }

  return (
    <section className="fade-rise flex w-full max-w-xl flex-col items-center text-center">
      <div className="relative mt-4 size-48 short:size-40">
        <div aria-hidden className="growth-halo absolute -inset-8 rounded-full" style={{ opacity: 0.45 + stay * 0.55 }} />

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
            <circle cx="100" cy="100" r={RING_R} fill="none" stroke="currentColor" strokeWidth="2" className="text-(--room-accent)/20" />
            <circle
              cx="100"
              cy="100"
              r={RING_R}
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={RING_LENGTH}
              strokeDashoffset={RING_LENGTH * (1 - stay)}
              className="stay-ring text-(--room-accent)"
              style={{ opacity: stay > 0 ? 1 : 0 }}
            />
          </svg>

          <div className="absolute inset-3">
            <div
              className="size-full rounded-full bg-radial-[at_35%_30%] from-white/90 via-(--room-soft)/70 to-(--room-soft)/20 shadow-[inset_0_0_0_1px_rgb(63_122_94/0.12),0_20px_40px_-24px_rgb(63_122_94/0.5)]"
              style={{ transform: `scale(${0.46 + bloom * 0.54})`, transition: settled ? 'transform 800ms ease' : 'none' }}
            >
              <Bloom count={Math.max(1, Math.round(bloom * 8))} />
            </div>
          </div>
        </button>
      </div>

      {fragments.length === 0 && <p className="mt-6 font-serif text-base text-(--room-muted)">머묾</p>}

      {adviceCount === 0 && (
        <p className="mt-3 font-serif text-[13px] text-(--room-muted)/55">5초간의 휴식</p>
      )}

      <AdviceStack
        lines={todayFragments(fragments).map((fragment) => fragment.phrase.trim()).filter(Boolean)}
        faint={yesterdayLine(fragments)}
      />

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
