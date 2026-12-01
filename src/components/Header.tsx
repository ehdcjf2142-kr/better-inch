import { useEffect, useRef, useState } from 'react'
import { CircleHelp, NotebookPen, Volume2, VolumeX, X } from 'lucide-react'
import { ROOMS, type RoomId } from '../rooms'
import { playSoftTick } from '../utils/soundEngine'

type Props = {
  activeRoom: RoomId
  onSelectRoom: (id: RoomId) => void
  soundOn: boolean
  onToggleSound: () => void
  memoOpen: boolean
  onToggleMemo: () => void
}

export function Header({
  activeRoom,
  onSelectRoom,
  soundOn,
  onToggleSound,
  memoOpen,
  onToggleMemo,
}: Props) {
  const [hypothesisOpen, setHypothesisOpen] = useState(false)
  const hypothesisRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!hypothesisOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (!hypothesisRef.current?.contains(e.target as Node)) setHypothesisOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHypothesisOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [hypothesisOpen])

  const toggleHypothesis = () => {
    playSoftTick()
    setHypothesisOpen((v) => !v)
  }

  return (
    <header className="relative z-30 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 pt-6 short:pt-5 sm:px-10 sm:pt-8">
      <div ref={hypothesisRef} className="relative flex flex-col gap-1">
        <span className="text-[10px] font-medium tracking-[0.32em] text-(--room-muted) uppercase">
          Better Inch Lab
        </span>
        <div className="flex items-center gap-2">
          <h1 className="font-serif text-lg font-medium tracking-tight sm:text-xl">한 뼘 실험실</h1>
          <button
            type="button"
            onClick={toggleHypothesis}
            aria-expanded={hypothesisOpen}
            aria-haspopup="dialog"
            aria-controls="hypothesis-popover"
            className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] whitespace-nowrap backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hypothesisOpen
                ? 'border-(--room-accent)/40 bg-white/85 text-(--room-ink)'
                : 'border-(--room-ink)/12 bg-white/45 text-(--room-muted) hover:border-(--room-accent)/30 hover:bg-white/75 hover:text-(--room-ink)'
            }`}
          >
            <CircleHelp size={11} strokeWidth={1.6} className="shrink-0 text-(--room-accent)" />
            <span>실험 가설</span>
          </button>
        </div>

        <div
          id="hypothesis-popover"
          inert={!hypothesisOpen}
          role="dialog"
          aria-label="한 뼘 실험실의 실험 가설"
          className={`absolute top-full left-0 z-40 mt-3 w-[min(21rem,calc(100vw-2.5rem))] origin-top-left rounded-2xl border border-(--room-ink)/10 bg-white/92 p-4 text-left shadow-[0_20px_50px_-20px_rgb(0_0_0/0.22)] backdrop-blur-xl transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            hypothesisOpen
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-medium tracking-[0.22em] text-(--room-accent) uppercase">
              실험 가설 · Better Inch
            </span>
            <button
              type="button"
              onClick={toggleHypothesis}
              aria-label="실험 가설 닫기"
              className="rounded-full p-1 text-(--room-muted) transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-(--room-ink)"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
          <p className="mt-2 font-serif text-[13.5px] leading-relaxed text-(--room-ink)/90">
            광고나 푼돈 앱의 초라함 대신, 감당 가능한 아주 작은 능동적 행동만으로 ‘내 삶이 한 뼘 나아지고 있다’는 기분 좋은 확신을 돌려주는 3가지 감성 실험입니다.
          </p>
        </div>
      </div>

      <nav aria-label="실험 방 전환" className="order-3 w-full lg:order-none lg:w-auto">
        <ul className="flex items-end justify-center gap-1 sm:gap-2">
          {ROOMS.map((room) => {
            const active = room.id === activeRoom
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex items-baseline gap-1.5 px-2 pt-2 pb-3 text-[13px] whitespace-nowrap transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-3 sm:text-sm ${
                    active ? 'text-(--room-ink)' : 'text-(--room-muted) hover:text-(--room-ink)'
                  }`}
                >
                  <span className="font-serif text-xs text-(--room-accent)">{room.id}.</span>
                  <span className={active ? 'font-medium' : ''}>{room.tabLabel}</span>
                  <span
                    className={`absolute inset-x-2 bottom-0 h-px origin-center bg-(--room-accent) transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inset-x-3 ${
                      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50'
                    }`}
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="flex items-center gap-2">
        <button
          type="button"
          data-memo-trigger
          onClick={onToggleMemo}
          aria-expanded={memoOpen}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs whitespace-nowrap backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-3.5 lg:hidden ${
            memoOpen
              ? 'border-(--room-accent)/35 bg-white/85 text-(--room-ink)'
              : 'border-(--room-ink)/10 bg-white/45 text-(--room-ink)/90 hover:bg-white/75'
          }`}
        >
          <NotebookPen size={14} strokeWidth={1.5} className="shrink-0 text-(--room-accent)" />
          <span className="sm:hidden">메모</span>
          <span className="hidden sm:inline">메모 & 체험 관리</span>
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? '소리 켜짐' : '소리 꺼짐'}
          className="flex items-center gap-2 rounded-full border border-(--room-ink)/10 bg-white/40 px-3 py-2 text-xs whitespace-nowrap text-(--room-muted) backdrop-blur-sm transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/65 hover:text-(--room-ink) sm:px-4"
        >
          {soundOn ? <Volume2 size={14} strokeWidth={1.5} /> : <VolumeX size={14} strokeWidth={1.5} />}
          <span className="hidden sm:inline">{soundOn ? '소리 켜짐' : '소리 꺼짐'}</span>
        </button>
      </div>
    </header>
  )
}
