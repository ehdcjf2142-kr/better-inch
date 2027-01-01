import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { tapLineAt } from '../../adviceLines'
import { todayFragments, yesterdayLine } from '../../notes'
import type { Fragment } from '../../traces'
import { playGoldenChime } from '../../utils/soundEngine'
import { speakQuietly } from '../../utils/speakLine'
import { AdviceStack } from '../AdviceStack'
import { QuietLine } from '../QuietLine'

const MIN_TAP_GAP_MS = 220

type Pop = { id: number; x: number; y: number; dx: number }

type Props = {
  fragments: Fragment[]
  memo: string
  onReserve: (phrase?: string) => void
  onWrite: (line: string) => void
}

export function LightRoom({ fragments, memo, onReserve, onWrite }: Props) {
  const [pops, setPops] = useState<Pop[]>([])
  const medallionRef = useRef<HTMLButtonElement>(null)
  const timersRef = useRef<Set<number>>(new Set())
  const lastTapAtRef = useRef(0)

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      timers.clear()
    }
  }, [])

  const later = (fn: () => void, ms: number) => {
    const timer = window.setTimeout(() => {
      timersRef.current.delete(timer)
      fn()
    }, ms)
    timersRef.current.add(timer)
  }

  const reserve = () => {
    const now = performance.now()
    if (now - lastTapAtRef.current < MIN_TAP_GAP_MS) return
    lastTapAtRef.current = now

    playGoldenChime()
    const nextCount = fragments.length + 1
    const phrase = nextCount % 5 === 0 ? tapLineAt(nextCount / 5 - 1) : undefined
    onReserve(phrase)
    if (phrase) speakQuietly(phrase)

    const id = Date.now()
    const box = medallionRef.current?.getBoundingClientRect()
    const x = box ? box.left + box.width / 2 : window.innerWidth / 2
    const y = box ? box.top + box.height / 2 : window.innerHeight / 2
    const dx = (Math.random() > 0.5 ? 1 : -1) * (28 + Math.random() * 36)
    setPops((current) => [...current.slice(-3), { id, x, y, dx }])
    later(() => setPops((current) => current.filter((pop) => pop.id !== id)), 1400)

    medallionRef.current?.classList.remove('tap-press')
    void medallionRef.current?.offsetWidth
    medallionRef.current?.classList.add('tap-press')
  }

  return (
    <section className="fade-rise flex w-full max-w-xl flex-col items-center text-center">
      <div className="relative mt-4 flex size-44 items-center justify-center short:size-36">
        <div aria-hidden className="medallion-halo absolute -inset-10 rounded-full" />

        <button
          ref={medallionRef}
          type="button"
          onClick={reserve}
          aria-label="톡"
          className="relative size-full rounded-full shadow-[0_18px_40px_-16px_rgb(168_130_58/0.55)] transition-[translate,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-18px_rgb(168_130_58/0.6)] focus-visible:ring-2 focus-visible:ring-[#d9b25f]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent focus-visible:outline-none"
        >
          <Medallion />
        </button>
      </div>

      <div className="mt-6 flex min-h-[4.5rem] flex-col items-center">
        {fragments.length === 0 && (
          <p className="font-serif text-base text-(--room-muted)">톡</p>
        )}

        {todayFragments(fragments).every((fragment) => !fragment.phrase.trim()) && (
          <p className="mt-3 font-serif text-[13px] text-(--room-muted)/55">5번 두드려보세요</p>
        )}
      </div>

      <AdviceStack
        lines={todayFragments(fragments).map((fragment) => fragment.phrase.trim()).filter(Boolean)}
        faint={yesterdayLine(fragments)}
      />

      {(fragments.length > 0 || memo.trim() || yesterdayLine(fragments)) && (
        <div className="mt-6">
          <QuietLine memo={memo} yesterday={yesterdayLine(fragments)} onChange={onWrite} />
        </div>
      )}

      {createPortal(
        pops.map((pop) => (
          <span
            key={pop.id}
            aria-hidden
            className="word-drop pointer-events-none fixed z-[80] font-serif text-[22px] text-[#5c4318]"
            style={{ left: pop.x, top: pop.y, '--dx': `${pop.dx}px` } as CSSProperties}
          >
            톡
          </span>
        )),
        document.body,
      )}
    </section>
  )
}

function Medallion() {
  const ticks = Array.from({ length: 48 }, (_, i) => i * 7.5)
  const star = Array.from({ length: 16 }, (_, i) => {
    const r = i % 2 === 0 ? (i % 4 === 0 ? 34 : 24) : 9
    const a = (i * Math.PI) / 8 - Math.PI / 2
    return `${100 + Math.cos(a) * r},${100 + Math.sin(a) * r}`
  }).join(' ')

  return (
    <svg viewBox="0 0 200 200" className="size-full" aria-hidden>
      <defs>
        <radialGradient id="medal-face" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff7df" />
          <stop offset="0.35" stopColor="#f1d690" />
          <stop offset="0.72" stopColor="#d4ab58" />
          <stop offset="1" stopColor="#a47c34" />
        </radialGradient>
        <linearGradient id="medal-star" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#e2bd6c" />
        </linearGradient>
        <radialGradient id="medal-sheen" cx="0.3" cy="0.22" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="100" r="99" fill="url(#medal-face)" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#fff6da" strokeWidth="0.8" opacity="0.7" />
      <circle cx="100" cy="100" r="84" fill="none" stroke="#8c6a2a" strokeWidth="0.6" opacity="0.35" />
      {ticks.map((deg) => (
        <line
          key={deg}
          x1="100"
          y1={deg % 30 === 0 ? 5 : 7}
          x2="100"
          y2="11"
          stroke="#8c6a2a"
          strokeWidth="0.6"
          opacity="0.35"
          transform={`rotate(${deg} 100 100)`}
        />
      ))}
      <circle cx="100" cy="100" r="52" fill="none" stroke="#fff6da" strokeWidth="0.5" opacity="0.5" />
      <polygon points={star} fill="url(#medal-star)" stroke="#a47c34" strokeWidth="0.5" strokeOpacity="0.5" />
      <circle cx="100" cy="100" r="4" fill="#fffaf0" />
      <circle cx="100" cy="100" r="99" fill="url(#medal-sheen)" />
    </svg>
  )
}
