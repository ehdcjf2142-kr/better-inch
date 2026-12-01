import { useEffect, useRef, useState } from 'react'
import { Check, Copy, NotebookPen, RotateCcw, X } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { ROOMS, type RoomId } from '../rooms'
import { playSoftTick } from '../utils/soundEngine'

type MemoKey = 'room1' | 'room2' | 'room3' | 'overall'

const MEMO_TABS: { key: MemoKey; label: string; title: string; heading: string }[] = [
  ...ROOMS.map((room) => ({
    key: `room${room.id}` as MemoKey,
    label: `${room.id}번`,
    title: `${room.id}. ${room.tabLabel}`,
    heading: `${room.id}번(${room.tabLabel.split(' ').at(-1)}) · ${room.gesture}`,
  })),
  { key: 'overall', label: '전체 총평', title: '전체 총평', heading: '전체 총평' },
]

const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long' })

const EMPTY_MEMOS: Record<MemoKey, string> = { room1: '', room2: '', room3: '', overall: '' }

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

type Props = {
  activeRoom: RoomId
  open: boolean
  onToggle: () => void
  onClose: () => void
  onResetTraces: () => void
}

export function MemoDrawer({ activeRoom, open, onToggle, onClose, onResetTraces }: Props) {
  const roomTab: MemoKey = `room${activeRoom}`
  const [tab, setTab] = useState<MemoKey>(roomTab)
  const [memos, setMemos] = useLocalStorage('better-inch:memos', EMPTY_MEMOS)
  const [copied, setCopied] = useState(false)
  const [resetStage, setResetStage] = useState<'idle' | 'confirm' | 'done'>('idle')
  const panelRef = useRef<HTMLDivElement>(null)
  const resetTimer = useRef<number | undefined>(undefined)
  const copyTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (panelRef.current?.contains(target) || target?.closest('[data-memo-trigger]')) return
      onClose()
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open, onClose])

  useEffect(
    () => () => {
      window.clearTimeout(resetTimer.current)
      window.clearTimeout(copyTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (open) setTab(roomTab)
  }, [open, roomTab])

  const handleCopy = async () => {
    const text = [
      `[한 뼘 실험실 · 내 생각 메모] ${dateFormat.format(new Date())}`,
      ...MEMO_TABS.map(({ key, heading }) => `■ ${heading}\n${memos[key].trim() || '(비어 있음)'}`),
    ].join('\n\n')
    if (await copyText(text)) {
      playSoftTick()
      setCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800)
    }
  }

  const handleReset = () => {
    window.clearTimeout(resetTimer.current)
    if (resetStage !== 'confirm') {
      setResetStage('confirm')
      resetTimer.current = window.setTimeout(() => setResetStage('idle'), 3500)
      return
    }
    onResetTraces()
    playSoftTick()
    setResetStage('done')
    resetTimer.current = window.setTimeout(() => setResetStage('idle'), 1800)
  }

  const current = MEMO_TABS.find((t) => t.key === tab)!

  return (
    <div className="pointer-events-none fixed top-20 right-4 z-40 flex flex-col items-end gap-3 sm:right-6 lg:top-auto lg:bottom-6">
      <div
        ref={panelRef}
        inert={!open}
        role="dialog"
        aria-label="내 생각 메모 & 체험 관리"
        className={`max-h-[calc(100svh-6.5rem)] w-[min(22rem,calc(100vw-2rem))] origin-top-right overflow-y-auto rounded-2xl border border-(--room-ink)/10 bg-white/88 p-5 shadow-[0_24px_60px_-24px_rgb(0_0_0/0.25)] backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:origin-bottom-right ${
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : '-translate-y-2 scale-95 opacity-0 lg:translate-y-3'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base">내 생각 메모</h3>
          <button
            type="button"
            onClick={onToggle}
            aria-label="메모 닫기"
            className="rounded-full p-1 text-(--room-muted) transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-(--room-ink)"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-4 flex gap-1 rounded-full bg-(--room-soft)/60 p-1 text-xs">
          {MEMO_TABS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex-1 rounded-full px-2 py-1.5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                tab === key ? 'bg-white text-(--room-ink) shadow-sm' : 'text-(--room-muted) hover:text-(--room-ink)'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <textarea
          value={memos[tab]}
          onChange={(e) => setMemos((m) => ({ ...m, [tab]: e.target.value }))}
          placeholder={`${current.title}에서 떠오른 기획 아이디어를 적어 두세요.`}
          rows={6}
          className="mt-3 w-full resize-none rounded-xl border border-(--room-ink)/10 bg-white/70 p-3 text-sm leading-relaxed text-(--room-ink) transition-colors duration-300 placeholder:text-(--room-muted)/70 focus:border-(--room-accent)/50 focus:outline-none"
        />
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-(--room-muted)">
          <Check size={12} strokeWidth={1.5} /> 입력하는 즉시 이 브라우저에 자동 저장됩니다
        </p>

        <div className="mt-4 flex gap-2 text-xs">
          <button
            type="button"
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-(--room-ink) px-3 py-2.5 text-white transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90"
          >
            {copied ? <Check size={13} strokeWidth={1.75} /> : <Copy size={13} strokeWidth={1.5} />}
            {copied ? '복사되었습니다' : '전체 메모 복사하기'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-2.5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              resetStage === 'confirm'
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-(--room-ink)/15 text-(--room-muted) hover:text-(--room-ink)'
            }`}
          >
            <RotateCcw size={13} strokeWidth={1.5} />
            {resetStage === 'confirm'
              ? '한 번 더 누르면 초기화'
              : resetStage === 'done'
                ? '초기화되었습니다'
                : '체험 흔적 초기화'}
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-(--room-muted)">
          체험 흔적 초기화는 방별 체험 횟수와 모은 조각·문구 기록을 지우며, 메모는 그대로 남습니다.
        </p>
      </div>

      <button
        type="button"
        data-memo-trigger
        onClick={onToggle}
        aria-expanded={open}
        className="pointer-events-auto hidden items-center gap-2 rounded-full border border-(--room-ink)/10 bg-white/60 px-4 py-2.5 text-xs text-(--room-ink) shadow-[0_8px_24px_-12px_rgb(0_0_0/0.2)] backdrop-blur-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/85 lg:flex"
      >
        <NotebookPen size={14} strokeWidth={1.5} className="text-(--room-accent)" />
        메모 & 체험 관리
      </button>
    </div>
  )
}
