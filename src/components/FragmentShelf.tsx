import type { ComponentType } from 'react'
import { dayKey } from '../notes'
import type { Fragment } from '../traces'

const PIECE = 16
const VISIBLE = 16

type Props = {
  fragments: Fragment[]
  Icon: ComponentType<{ variant: number; size?: number }>
}

export function FragmentShelf({ fragments, Icon }: Props) {
  const today = dayKey(Date.now())
  const hidden = Math.max(fragments.length - VISIBLE, 0)
  const visible = fragments.slice(hidden)

  return (
    <div className="remainder-tray mx-auto flex min-h-9 w-full max-w-[13rem] items-end justify-center px-3 py-2">
      <div className="flex flex-wrap content-end items-end justify-center gap-1">
        {visible.map((fragment, i) => {
          const earlier = dayKey(fragment.at) < today
          return (
            <span key={fragment.id} className={`piece-in ${earlier ? 'opacity-40' : ''}`}>
              <Icon variant={hidden + i} size={PIECE} />
            </span>
          )
        })}
      </div>
    </div>
  )
}
