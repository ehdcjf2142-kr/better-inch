import { Volume2, VolumeX } from 'lucide-react'
import { ROOMS, type RoomId } from '../rooms'

type Props = {
  activeRoom: RoomId
  onSelectRoom: (id: RoomId) => void
  soundOn: boolean
  onToggleSound: () => void
}

export function Header({ activeRoom, onSelectRoom, soundOn, onToggleSound }: Props) {
  return (
    <header className="relative z-30 mx-auto flex w-full max-w-3xl items-center justify-between px-5 pt-6 short:pt-4 sm:px-8 sm:pt-8">
      <nav aria-label="방 바꾸기">
        <ul className="flex items-center gap-1">
          {ROOMS.map((room) => {
            const active = room.id === activeRoom
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-3.5 py-1.5 text-sm transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? 'bg-(--room-soft)/80 text-(--room-ink)'
                      : 'text-(--room-muted) hover:text-(--room-ink)'
                  }`}
                >
                  {room.gesture}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <button
        type="button"
        onClick={onToggleSound}
        aria-pressed={soundOn}
        aria-label={soundOn ? '소리 켜짐' : '소리 꺼짐'}
        className="rounded-full p-2 text-(--room-muted) transition-colors duration-300 hover:text-(--room-ink)"
      >
        {soundOn ? <Volume2 size={16} strokeWidth={1.5} /> : <VolumeX size={16} strokeWidth={1.5} />}
      </button>
    </header>
  )
}
