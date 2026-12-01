import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { ChevronsRight } from 'lucide-react'
import { pickPhrase, RELEASE_PHRASES } from '../../phrases'
import type { Room } from '../../rooms'
import type { Fragment } from '../../traces'
import { playSlideClear, playSoftTick, startSlideBreeze, type SlideBreeze } from '../../utils/soundEngine'
import { CobaltFragmentIcon } from '../fragmentIcons'
import { FragmentShelf } from '../FragmentShelf'
import { RoomIntro } from '../RoomIntro'

const SNAP_AT = 0.85
const PAD = 8
/** 카드가 손끝을 따라붙는 속도(1/s). 낮을수록 묵직하게 끌려온다. */
const FOLLOW = 14
const SPRING_K = 170
const SPRING_C = 2 * 0.75 * Math.sqrt(SPRING_K)
const TAP_SLOP = 6
const TAP_MS = 300
const DOUBLE_TAP_MS = 380
const MAX_RIPPLES = 3

type Motion =
  | { kind: 'rest' }
  | { kind: 'drag' }
  | { kind: 'spring' }
  | { kind: 'glide'; from: number; start: number; dur: number; auto: boolean }

type Grab = { id: number; x: number; pos: number; at: number; moved: number }

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)
const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

type Props = {
  room: Room
  fragments: Fragment[]
  onRelease: (phrase: string) => void
}

export function ReleaseRoom({ room, fragments, onRelease }: Props) {
  const [view, setView] = useState({ pos: 0, tilt: 0 })
  const [held, setHeld] = useState(false)
  const [cleared, setCleared] = useState(false)
  const [round, setRound] = useState(0)
  const [ripples, setRipples] = useState<number[]>([])
  const trackRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLButtonElement>(null)
  const sim = useRef({ pos: 0, vel: 0, target: 0, last: 0, motion: { kind: 'rest' } as Motion })
  const grab = useRef<Grab | null>(null)
  const clearedRef = useRef(false)
  const lastTap = useRef(0)
  const breeze = useRef<SlideBreeze | null>(null)
  const rafRef = useRef(0)
  const timersRef = useRef<Set<number>>(new Set())
  const latest = fragments.at(-1)
  const lastPhraseRef = useRef(latest?.phrase)

  useEffect(() => {
    lastPhraseRef.current = latest?.phrase
  }, [latest?.phrase])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      cancelAnimationFrame(rafRef.current)
      timers.forEach((id) => window.clearTimeout(id))
      timers.clear()
      grab.current = null
      breeze.current?.stop()
      breeze.current = null
    }
  }, [])

  const later = (fn: () => void, ms: number) => {
    const timer = window.setTimeout(() => {
      timersRef.current.delete(timer)
      fn()
    }, ms)
    timersRef.current.add(timer)
  }

  const stopBreeze = () => {
    breeze.current?.stop()
    breeze.current = null
  }

  const travel = () => {
    const track = trackRef.current
    const card = cardRef.current
    return track && card ? Math.max(track.clientWidth - card.offsetWidth - PAD * 2, 1) : 1
  }

  const complete = () => {
    if (clearedRef.current) return
    clearedRef.current = true
    cancelAnimationFrame(rafRef.current)

    const s = sim.current
    s.motion = { kind: 'rest' }
    s.pos = 1
    s.vel = 0
    grab.current = null
    setHeld(false)
    setView({ pos: 1, tilt: 0 })
    stopBreeze()
    playSlideClear()

    const nextPhrase = pickPhrase(RELEASE_PHRASES, lastPhraseRef.current)
    lastPhraseRef.current = nextPhrase
    onRelease(nextPhrase)
    setCleared(true)

    const id = Date.now() + Math.random()
    setRipples((r) => [...r.slice(-(MAX_RIPPLES - 1)), id])
    later(() => setRipples((r) => r.filter((x) => x !== id)), 3600)
  }

  const frame = (now: number) => {
    if (clearedRef.current) return
    const s = sim.current
    const m = s.motion
    const dt = Math.min((now - s.last) / 1000, 1 / 30)
    s.last = now
    const prev = s.pos

    if (m.kind === 'drag') {
      s.pos += (s.target - s.pos) * (1 - Math.exp(-FOLLOW * dt))
    } else if (m.kind === 'spring') {
      s.vel += (-SPRING_K * s.pos - SPRING_C * s.vel) * dt
      s.pos += s.vel * dt
    } else if (m.kind === 'glide') {
      const t = Math.min((now - m.start) / m.dur, 1)
      s.pos = m.from + (1 - m.from) * (m.auto ? easeInOut(t) : easeOut(t))
      if (t >= 1) return complete()
    }
    if (m.kind !== 'spring' && dt > 0) s.vel = (s.pos - prev) / dt

    if (m.kind === 'drag' && s.pos >= 0.985) return complete()

    if (m.kind === 'spring' && Math.abs(s.pos) < 0.0015 && Math.abs(s.vel) < 0.02) {
      s.pos = 0
      s.vel = 0
      s.motion = { kind: 'rest' }
      stopBreeze()
    }

    breeze.current?.update(Math.max(s.pos, 0), Math.abs(s.vel))
    setView({ pos: s.pos, tilt: clamp(s.vel * 1.6, -2.4, 2.4) })
    if (s.motion.kind !== 'rest') rafRef.current = requestAnimationFrame(frame)
  }

  const run = () => {
    cancelAnimationFrame(rafRef.current)
    sim.current.last = performance.now()
    rafRef.current = requestAnimationFrame(frame)
  }

  const glide = (auto: boolean) => {
    if (clearedRef.current) return
    const s = sim.current
    s.motion = { kind: 'glide', from: s.pos, start: performance.now(), dur: auto ? 950 : 420, auto }
    breeze.current ??= startSlideBreeze()
    run()
  }

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (clearedRef.current || grab.current || sim.current.motion.kind === 'glide') return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // 합성 이벤트 등 포인터 캡처를 지원하지 않는 경우 무시
    }
    const s = sim.current
    grab.current = { id: e.pointerId, x: e.clientX, pos: s.pos, at: performance.now(), moved: 0 }
    s.target = s.pos
    s.motion = { kind: 'drag' }
    setHeld(true)
    breeze.current ??= startSlideBreeze()
    run()
  }

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const g = grab.current
    if (!g || g.id !== e.pointerId) return
    const dx = e.clientX - g.x
    g.moved = Math.max(g.moved, Math.abs(dx))
    sim.current.target = clamp(g.pos + dx / travel(), 0, 1)
  }

  const endGrab = (e: PointerEvent<HTMLButtonElement>, canceled: boolean) => {
    const g = grab.current
    if (!g || g.id !== e.pointerId) return
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // 이미 해제된 경우 무시
    }
    grab.current = null
    setHeld(false)
    if (clearedRef.current) return

    const s = sim.current
    const now = performance.now()
    const tapped = !canceled && g.moved < TAP_SLOP && now - g.at < TAP_MS
    if (tapped && now - lastTap.current < DOUBLE_TAP_MS) {
      lastTap.current = 0
      return glide(true)
    }
    if (tapped) lastTap.current = now

    if (Math.max(s.pos, s.target) >= SNAP_AT) glide(false)
    else {
      s.motion = { kind: 'spring' }
      run()
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    if (e.repeat) return
    if (!clearedRef.current && !grab.current && sim.current.motion.kind !== 'glide') glide(true)
  }

  const refill = () => {
    playSoftTick()
    cancelAnimationFrame(rafRef.current)
    stopBreeze()
    grab.current = null
    clearedRef.current = false
    sim.current = { pos: 0, vel: 0, target: 0, last: 0, motion: { kind: 'rest' } }
    lastTap.current = 0
    setHeld(false)
    setView({ pos: 0, tilt: 0 })
    setCleared(false)
    setRound((r) => r + 1)
  }

  const pos = clamp(view.pos, -0.05, 1)
  const fogMoving = !cleared && pos > 0

  return (
    <section className="fade-rise flex w-full max-w-xl flex-col items-center text-center">
      <RoomIntro room={room} />

      <div className="relative mt-10 w-full max-w-md short:mt-6">
        {ripples.map((id) => (
          <div key={id} aria-hidden className="pointer-events-none absolute inset-0">
            <span className="water-wash absolute top-1/2 left-1/2 -mt-20 -ml-20 size-40 rounded-full" />
            {[0, 260, 560, 900].map((delay) => (
              <span
                key={delay}
                className="water-ripple absolute top-1/2 left-1/2 -mt-20 -ml-20 size-40 rounded-full border border-[#4a74c0]/40"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        ))}

        <div
          ref={trackRef}
          className="@container relative h-32 touch-none overflow-hidden rounded-[1.75rem] border border-white/70 shadow-[inset_0_1px_3px_rgb(28_36_51/0.08),0_20px_44px_-26px_rgb(47_79_143/0.5)] select-none [--card-w:9.5rem] sm:[--card-w:11rem]"
          style={{ '--edge': `calc(${PAD}px + (100cqw - var(--card-w) - ${PAD * 2}px) * ${Math.max(pos, 0)})` } as CSSProperties}
        >
          <div aria-hidden className="clear-water absolute inset-0">
            <svg className="water-shimmer absolute inset-y-0 -left-1/4 h-full w-[150%]" viewBox="0 0 300 100" preserveAspectRatio="none">
              {[28, 52, 76].map((y, i) => (
                <path
                  key={y}
                  d={`M0 ${y} Q 25 ${y - 6} 50 ${y} T 100 ${y} T 150 ${y} T 200 ${y} T 250 ${y} T 300 ${y}`}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="0.6"
                  opacity={0.22 - i * 0.05}
                />
              ))}
            </svg>
          </div>

          <div
            aria-hidden
            className="fog-veil absolute inset-0"
            style={{
              opacity: cleared ? 0 : 1 - Math.max(pos, 0) * 0.55,
              maskImage: 'linear-gradient(to right, transparent calc(var(--edge) - 80px), #000 calc(var(--edge) - 8px))',
              WebkitMaskImage: 'linear-gradient(to right, transparent calc(var(--edge) - 80px), #000 calc(var(--edge) - 8px))',
              transition: fogMoving ? 'none' : 'opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div className="fog-drift absolute -inset-1/4" />
          </div>

          {cleared && latest && (
            <p
              key={latest.id}
              className="phrase-rise absolute inset-0 flex items-center justify-center px-6 text-center font-serif text-[14px] leading-relaxed text-white/95 [animation-delay:350ms] [text-shadow:0_1px_14px_rgb(20_40_90/0.55)] sm:px-10 sm:text-[15px]"
            >
              {latest.phrase}
            </p>
          )}

          <button
            key={round}
            ref={cardRef}
            type="button"
            tabIndex={cleared ? -1 : 0}
            aria-label="오늘의 무게 카드. 오른쪽 끝까지 밀거나 두 번 눌러 비우기"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endGrab(e, false)}
            onPointerCancel={(e) => endGrab(e, true)}
            onKeyDown={onKeyDown}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
            className={`fog-card absolute top-2 bottom-2 left-2 w-(--card-w) touch-none rounded-[1.25rem] border border-white/80 backdrop-blur-md transition-[scale,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] select-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-(--room-accent)/40 focus-visible:outline-none ${
              cleared ? 'card-dissolve pointer-events-none' : 'fog-card-in cursor-grab active:cursor-grabbing'
            } ${held ? 'shadow-[0_22px_36px_-16px_rgb(28_36_51/0.45),inset_0_1px_0_rgb(255_255_255/0.9)]' : 'shadow-[0_14px_28px_-14px_rgb(28_36_51/0.4),inset_0_1px_0_rgb(255_255_255/0.9)]'}`}
            style={{
              translate: `calc((100cqw - 100% - ${PAD * 2}px) * ${pos}) 0`,
              rotate: `${view.tilt}deg`,
              scale: held ? '1.02' : '1',
            }}
          >
            <span className="flex h-full items-center gap-2 px-4">
              <span className="flex-1 text-left">
                <span className="block text-[10px] tracking-[0.2em] text-(--room-muted)">오늘의 무게</span>
                <span className="mt-1.5 block font-serif text-[13px] leading-snug text-(--room-ink)/80">
                  오늘 마음에 남아 있는 무거운 공기
                </span>
              </span>
              <ChevronsRight size={16} strokeWidth={1.25} className="nudge-right shrink-0 text-(--room-muted)" />
            </span>
          </button>
        </div>
      </div>

      <div className="mt-8 flex min-h-14 flex-col items-center justify-start gap-1.5 short:mt-5">
        {cleared ? (
          <button
            type="button"
            onClick={refill}
            className="fade-rise rounded-full border border-(--room-ink)/10 bg-white/50 px-5 py-2 text-xs text-(--room-ink)/80 backdrop-blur-sm transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [animation-delay:900ms] hover:bg-white/80 hover:text-(--room-ink)"
          >
            새로운 무게 하나 더 비우기
          </button>
        ) : (
          <>
            <p className="text-sm text-(--room-muted)">안개 카드를 잡고 오른쪽 끝까지 스윽 밀어 보세요.</p>
            <p className="text-[11px] text-(--room-muted)/70">밀기가 어려울 때는 카드를 두 번 빠르게 눌러도 비워집니다</p>
          </>
        )}
      </div>

      <div className="mt-6 w-full short:mt-4">
        <FragmentShelf
          title="맑게 비워 낸 물결의 조각"
          emptyText="아직 비워 낸 조각이 없습니다"
          fragments={fragments}
          Icon={CobaltFragmentIcon}
        />
      </div>
    </section>
  )
}
