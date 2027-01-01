import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const KEEP = 5

type Row = { id: string; text: string; leaving: boolean }

type Props = {
  lines: string[]
  faint?: string
}

export function AdviceStack({ lines, faint }: Props) {
  const [rows, setRows] = useState<Row[]>(() =>
    lines.slice(-KEEP).reverse().map((text, i) => ({ id: `seed-${i}-${text}`, text, leaving: false })),
  )
  const seen = useRef(lines.length)
  const listRef = useRef<HTMLDivElement>(null)
  const tops = useRef(new Map<string, number>())

  useEffect(() => {
    if (lines.length <= seen.current) {
      seen.current = lines.length
      return
    }
    const text = lines[lines.length - 1]
    seen.current = lines.length
    setRows((current) => {
      const next = [{ id: `${Date.now()}-${text}`, text, leaving: false }, ...current.filter((row) => !row.leaving)]
      if (next.length <= KEEP) return next
      return next.map((row, i) => (i === KEEP ? { ...row, leaving: true } : row)).slice(0, KEEP + 1)
    })
  }, [lines])

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const nodes = [...list.querySelectorAll<HTMLElement>('[data-advice]')]
    for (const node of nodes) {
      const id = node.dataset.advice ?? ''
      const top = node.getBoundingClientRect().top
      const prev = tops.current.get(id)
      if (prev !== undefined && Math.abs(prev - top) > 1) {
        node.style.transition = 'none'
        node.style.transform = `translateY(${prev - top}px)`
        requestAnimationFrame(() => {
          node.style.transition = ''
          node.style.transform = ''
        })
      }
      tops.current.set(id, top)
    }
  }, [rows])

  useEffect(() => {
    if (!rows.some((row) => row.leaving)) return
    const timer = window.setTimeout(() => {
      setRows((current) => current.filter((row) => !row.leaving))
    }, 700)
    return () => window.clearTimeout(timer)
  }, [rows])

  if (rows.length === 0) {
    if (!faint) return null
    return <p className="mt-6 max-w-sm font-serif text-[15px] leading-relaxed text-(--room-muted)/70">{faint}</p>
  }

  return (
    <div ref={listRef} className="advice-stack mt-6 flex w-full max-w-sm flex-col items-center">
      {rows.map((row, i) => (
        <p
          key={row.id}
          data-advice={row.id}
          className={`advice-line font-serif text-[15px] leading-relaxed ${
            row.leaving ? 'advice-leave' : i === 0 ? 'text-(--room-ink)/85' : 'text-(--room-muted)/75'
          }`}
        >
          {row.text}
        </p>
      ))}
    </div>
  )
}
