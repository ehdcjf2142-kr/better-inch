import { useId } from 'react'

type IconProps = { variant: number; size?: number }

/** 1번 방 조각: 금빛 호박 보석(짝수)과 별빛 보석(홀수)을 번갈아 그린다. */
export function GoldFragmentIcon({ variant, size = 22 }: IconProps) {
  const id = useId()
  const fill = `${id}-fill`
  const shine = `${id}-shine`

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id={fill} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#fff4d2" />
          <stop offset="0.45" stopColor="#e9c46f" />
          <stop offset="1" stopColor="#a8792c" />
        </linearGradient>
        <radialGradient id={shine} cx="0.35" cy="0.3" r="0.6">
          <stop offset="0" stopColor="#fffaf0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fffaf0" stopOpacity="0" />
        </radialGradient>
      </defs>
      {variant % 2 === 0 ? (
        <g>
          <polygon points="12,2.5 19.5,7 19.5,17 12,21.5 4.5,17 4.5,7" fill={`url(#${fill})`} />
          <polygon points="12,6.5 16,9 16,15 12,17.5 8,15 8,9" fill="#f6dc95" opacity="0.75" />
          <path
            d="M12 2.5 L12 6.5 M19.5 7 L16 9 M19.5 17 L16 15 M12 21.5 L12 17.5 M4.5 17 L8 15 M4.5 7 L8 9"
            stroke="#fff6dc"
            strokeWidth="0.5"
            opacity="0.8"
          />
          <polygon points="12,2.5 19.5,7 19.5,17 12,21.5 4.5,17 4.5,7" fill={`url(#${shine})`} />
        </g>
      ) : (
        <g>
          <path
            d="M12 1.8 C12.9 8 16 11.1 22.2 12 C16 12.9 12.9 16 12 22.2 C11.1 16 8 12.9 1.8 12 C8 11.1 11.1 8 12 1.8 Z"
            fill={`url(#${fill})`}
          />
          <path d="M12 7 L13 11 L17 12 L13 13 L12 17 L11 13 L7 12 L11 11 Z" fill="#fff6dc" opacity="0.7" />
          <circle cx="12" cy="12" r="1.3" fill="#fffaf0" />
        </g>
      )}
    </svg>
  )
}

/** 2번 방 조각: 에메랄드 이슬(짝수)과 새싹(홀수)을 번갈아 그린다. */
export function DewFragmentIcon({ variant, size = 22 }: IconProps) {
  const id = useId()
  const fill = `${id}-fill`

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id={fill} x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#e3f4e8" />
          <stop offset="0.5" stopColor="#7fbf98" />
          <stop offset="1" stopColor="#2f6b4f" />
        </linearGradient>
      </defs>
      {variant % 2 === 0 ? (
        <g>
          <path d="M12 2.5 C12 2.5 5.5 10.5 5.5 14.8 A6.5 6.5 0 0 0 18.5 14.8 C18.5 10.5 12 2.5 12 2.5 Z" fill={`url(#${fill})`} />
          <path d="M9.2 13.2 C9.2 11.4 10.2 9.6 11.2 8.4" stroke="#f4fbf6" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.85" />
          <circle cx="9.4" cy="15.6" r="0.9" fill="#f4fbf6" opacity="0.7" />
        </g>
      ) : (
        <g>
          <path d="M12 21.5 C12 17.5 12 14 12.4 10.5" stroke="#3f7a5e" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M12.3 12 C8.5 12.2 5.2 9.8 4.4 5.6 C8.6 5.4 11.8 7.8 12.3 12 Z" fill={`url(#${fill})`} />
          <path d="M12.5 10.2 C13 6.4 15.9 3.6 20 3.4 C19.8 7.6 16.6 10.2 12.5 10.2 Z" fill={`url(#${fill})`} />
          <path d="M12.2 11.6 C10 10.4 7.6 8.4 6.4 6.6 M12.7 9.8 C14.6 8.4 16.6 6.4 18.4 5" stroke="#f4fbf6" strokeWidth="0.5" opacity="0.7" fill="none" />
        </g>
      )}
    </svg>
  )
}

/** 3번 방 조각: 코발트 조약돌(짝수)과 물결 조각(홀수)을 번갈아 그린다. */
export function CobaltFragmentIcon({ variant, size = 22 }: IconProps) {
  const id = useId()
  const fill = `${id}-fill`

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id={fill} x1="0.25" y1="0" x2="0.75" y2="1">
          <stop offset="0" stopColor="#e4ecfa" />
          <stop offset="0.5" stopColor="#7f9fd8" />
          <stop offset="1" stopColor="#2f4f8f" />
        </linearGradient>
      </defs>
      {variant % 2 === 0 ? (
        <g>
          <path
            d="M12 5 C16.9 4.8 20.6 8.1 20.3 12.7 C20 17 16.5 19.6 11.8 19.5 C7.1 19.4 3.7 16.8 3.7 12.6 C3.7 8.3 7.3 5.2 12 5 Z"
            fill={`url(#${fill})`}
          />
          <ellipse cx="9.4" cy="9.4" rx="3" ry="1.5" fill="#ffffff" opacity="0.7" transform="rotate(-22 9.4 9.4)" />
          <path d="M7.5 15.6 C10 17 14 17 16.8 15.2" stroke="#f2f6fd" strokeWidth="0.6" strokeLinecap="round" fill="none" opacity="0.6" />
        </g>
      ) : (
        <g>
          <circle cx="12" cy="12" r="8.8" fill={`url(#${fill})`} />
          <path d="M5.2 10.6 C7.4 8.6 9.6 8.6 12 10.6 S16.6 12.6 18.8 10.6" stroke="#f2f6fd" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.9" />
          <path d="M6.4 14.4 C8.4 12.8 10.2 12.8 12 14.4 S15.6 16 17.6 14.4" stroke="#f2f6fd" strokeWidth="0.8" strokeLinecap="round" fill="none" opacity="0.6" />
        </g>
      )}
    </svg>
  )
}
