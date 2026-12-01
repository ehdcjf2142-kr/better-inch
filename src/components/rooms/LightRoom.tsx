import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { LIGHT_PHRASES, pickPhrase } from '../../phrases'
import type { Room } from '../../rooms'
import type { Fragment } from '../../traces'
import { playGoldenChime } from '../../utils/soundEngine'
import { GoldFragmentIcon } from '../fragmentIcons'
import { FragmentShelf } from '../FragmentShelf'
import { RoomIntro } from '../RoomIntro'

const FLECK_COLORS = ['#fff3cf', '#f6e3a8', '#e9c97a', '#d4a94f']
const MIN_TAP_GAP_MS = 220
const MAX_BURSTS = 4

type Fleck = { dx: number; dy: number; rot: number; size: number; delay: number; dur: number; color: string }
type Burst = { id: number; flecks: Fleck[] }

function makeFlecks(): Fleck[] {
  return Array.from({ length: 18 }, () => {
    const angle = Math.random() * Math.PI * 2
    const dist = 130 + Math.random() * 220
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      rot: (Math.random() - 0.5) * 540,
      size: 3 + Math.random() * 4,
      delay: Math.random() * 140,
      dur: 1200 + Math.random() * 700,
      color: FLECK_COLORS[Math.floor(Math.random() * FLECK_COLORS.length)],
    }
  })
}

type Props = {
  room: Room
  fragments: Fragment[]
  onReserve: (phrase: string) => void
}

export function LightRoom({ room, fragments, onReserve }: Props) {
  const [bursts, setBursts] = useState<Burst[]>([])
  const medallionRef = useRef<HTMLButtonElement>(null)
  const medallionAnimRef = useRef<Animation | null>(null)
  const timersRef = useRef<Set<number>>(new Set())
  const lastTapAtRef = useRef(0)
  const latest = fragments.at(-1)
  const lastPhraseRef = useRef(latest?.phrase)

  useEffect(() => {
    lastPhraseRef.current = latest?.phrase
  }, [latest?.phrase])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
      timers.clear()
      medallionAnimRef.current?.cancel()
    }
  }, [])

  const reserve = () => {
    const now = performance.now()
    if (now - lastTapAtRef.current < MIN_TAP_GAP_MS) return
    lastTapAtRef.current = now

    playGoldenChime()
    const nextPhrase = pickPhrase(LIGHT_PHRASES, lastPhraseRef.current)
    lastPhraseRef.current = nextPhrase
    onReserve(nextPhrase)

    const id = Date.now() + Math.random()
    setBursts((b) => [...b.slice(-(MAX_BURSTS - 1)), { id, flecks: makeFlecks() }])
    const timer = window.setTimeout(() => {
      timersRef.current.delete(timer)
      setBursts((b) => b.filter((x) => x.id !== id))
    }, 2600)
    timersRef.current.add(timer)

    medallionAnimRef.current?.cancel()
    medallionAnimRef.current =
      medallionRef.current?.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(0.95)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }],
        { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      ) ?? null
  }

  return (
    <section className="fade-rise flex w-full max-w-xl flex-col items-center text-center">
      <RoomIntro room={room} />

      <div className="relative mt-10 flex size-44 items-center justify-center short:mt-6 short:size-36">
        <div aria-hidden className="medallion-halo absolute -inset-10 rounded-full" />

        {bursts.map((burst) => (
          <div key={burst.id} aria-hidden className="pointer-events-none absolute inset-0">
            <span className="gold-wash absolute inset-0 rounded-full" />
            {[0, 220, 440].map((delay) => (
              <span
                key={delay}
                className="gold-ripple absolute inset-0 rounded-full border border-[#d9b25f]/70"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
            {burst.flecks.map((f, i) => (
              <span
                key={i}
                className="gold-fleck absolute top-1/2 left-1/2 rounded-[1px]"
                style={
                  {
                    width: f.size,
                    height: f.size * 0.6,
                    background: f.color,
                    '--dx': `${f.dx}px`,
                    '--dy': `${f.dy}px`,
                    '--rot': `${f.rot}deg`,
                    animationDelay: `${f.delay}ms`,
                    animationDuration: `${f.dur}ms`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ))}

        <button
          ref={medallionRef}
          type="button"
          onClick={reserve}
          aria-label="빛의 인장 톡 누르기"
          className="relative size-full rounded-full shadow-[0_18px_40px_-16px_rgb(168_130_58/0.55)] transition-[translate,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-18px_rgb(168_130_58/0.6)] focus-visible:ring-2 focus-visible:ring-[#d9b25f]/60 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent focus-visible:outline-none"
        >
          <Medallion />
        </button>
      </div>

      <div className="mt-8 flex min-h-14 max-w-md items-start justify-center short:mt-5">
        {latest ? (
          <p key={latest.id} className="phrase-rise font-serif text-[15px] leading-relaxed text-(--room-ink)/90 sm:text-base">
            {latest.phrase}
          </p>
        ) : (
          <p className="text-sm text-(--room-muted)">금빛 인장을 한 번, 가볍게 톡 눌러 보세요.</p>
        )}
      </div>

      <div className="mt-6 w-full short:mt-4">
        <FragmentShelf
          title="내가 모은 빛의 조각"
          emptyText="아직 모인 조각이 없습니다"
          fragments={fragments}
          Icon={GoldFragmentIcon}
        />
      </div>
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
