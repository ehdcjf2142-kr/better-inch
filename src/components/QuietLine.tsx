import { useEffect, useRef, useState } from 'react'
import { latestLine } from '../notes'

type Props = {
  memo: string
  yesterday: string
  onChange: (next: string) => void
}

export function QuietLine({ memo, yesterday, onChange }: Props) {
  const line = latestLine(memo)
  const shown = line || yesterday
  const faded = !line && Boolean(yesterday)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(line)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) setDraft(line)
  }, [editing, line])

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const commit = () => {
    onChange(draft.trim())
    setEditing(false)
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          }
          if (e.key === 'Escape') {
            setDraft(line)
            setEditing(false)
          }
        }}
        aria-label="한 줄"
        className="w-full max-w-xs border-0 border-b border-(--room-ink)/15 bg-transparent px-1 py-1 text-center font-serif text-[15px] text-(--room-ink) outline-none focus:border-(--room-accent)/40"
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setEditing(true)}
      aria-label="한 줄"
      className={`min-h-8 w-full max-w-xs px-1 py-1 text-center font-serif text-[15px] leading-relaxed ${
        shown
          ? faded
            ? 'text-(--room-muted)/70'
            : 'text-(--room-ink)/85'
          : 'border-b border-(--room-ink)/10 text-transparent'
      }`}
    >
      {shown || '·'}
    </button>
  )
}
