import { useEffect, useRef, useState } from 'react'

const KEEP = 5
const SINK_MS = 14000

type Row = { id: string; text: string }

type Props = {
  lines: string[]
  faint?: string
}

export function AdviceStack({ lines, faint }: Props) {
  const [rows, setRows] = useState<Row[]>(() =>
    lines.slice(-KEEP).reverse().map((text, i) => ({ id: `seed-${i}-${text}`, text })),
  )
  const seen = useRef(lines.length)

  useEffect(() => {
    if (lines.length <= seen.current) {
      seen.current = lines.length
      return
    }
    const text = lines[lines.length - 1]
    seen.current = lines.length
    setRows((current) => [{ id: `${Date.now()}-${text}`, text }, ...current].slice(0, KEEP))
  }, [lines])

  if (rows.length === 0) {
    if (!faint) return null
    return <p className="mt-6 max-w-sm font-serif text-[15px] leading-relaxed text-(--room-muted)/70">{faint}</p>
  }

  return (
    <div className="advice-tank mt-6 w-full max-w-sm">
      {rows.map((row, i) => (
        <p
          key={row.id}
          className={`advice-sink font-serif text-[15px] leading-relaxed ${
            i === 0 ? 'text-(--room-ink)/85' : 'text-(--room-muted)/80'
          }`}
          style={{ animationDuration: `${SINK_MS}ms`, top: `${i * 1.7}rem` }}
          onAnimationEnd={() => setRows((current) => current.filter((item) => item.id !== row.id))}
        >
          {row.text}
        </p>
      ))}
    </div>
  )
}
