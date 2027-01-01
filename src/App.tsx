import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { GrowthRoom } from './components/rooms/GrowthRoom'
import { LightRoom } from './components/rooms/LightRoom'
import { ReleaseRoom } from './components/rooms/ReleaseRoom'
import { useLocalStorage } from './hooks/useLocalStorage'
import { EMPTY_MEMOS, latestLine, memoKey } from './notes'
import { ROOMS, roomStyle, type RoomId } from './rooms'
import { createFragment, EMPTY_TRACES, withoutLegacyPhrases } from './traces'
import { isSoundEnabled, playSoftTick, setSoundEnabled } from './utils/soundEngine'

export default function App() {
  const [activeRoom, setActiveRoom] = useState<RoomId>(1)
  const [soundOn, setSoundOn] = useState(isSoundEnabled)
  const [traces, setTraces] = useLocalStorage('better-inch:traces', EMPTY_TRACES)
  const [memos, setMemos] = useLocalStorage('better-inch:memos', EMPTY_MEMOS)

  const room = ROOMS.find((r) => r.id === activeRoom)!
  const warmed = traces[1].length + traces[2].length + traces[3].length > 0

  useEffect(() => {
    setTraces((current) => withoutLegacyPhrases(current))
  }, [setTraces])

  const addFragment = (id: RoomId) =>
    setTraces((t) => ({ ...t, [id]: [...t[id], createFragment(latestLine(memos[memoKey(id)]))] }))

  const writeLine = (id: RoomId, line: string) =>
    setMemos((current) => ({ ...current, [memoKey(id)]: line }))

  const selectRoom = (id: RoomId) => {
    if (id === activeRoom) return
    playSoftTick()
    setActiveRoom(id)
  }

  const toggleSound = () => {
    const next = !soundOn
    setSoundEnabled(next)
    setSoundOn(next)
    playSoftTick()
  }

  return (
    <div
      style={roomStyle(room)}
      className={`room-stage relative flex min-h-svh flex-col overflow-hidden ${warmed ? 'room-warmed' : ''}`}
    >
      <div aria-hidden className="ambient-glow pointer-events-none absolute inset-0" />

      <Header
        activeRoom={activeRoom}
        onSelectRoom={selectRoom}
        soundOn={soundOn}
        onToggleSound={toggleSound}
      />

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 pt-4 pb-16 short:pt-2 sm:px-6 sm:pt-6">
        {activeRoom === 1 && (
          <LightRoom
            fragments={traces[1]}
            memo={memos.room1}
            onReserve={() => addFragment(1)}
            onWrite={(line) => writeLine(1, line)}
          />
        )}
        {activeRoom === 2 && (
          <GrowthRoom
            fragments={traces[2]}
            memo={memos.room2}
            onGrow={() => addFragment(2)}
            onWrite={(line) => writeLine(2, line)}
          />
        )}
        {activeRoom === 3 && (
          <ReleaseRoom
            fragments={traces[3]}
            memo={memos.room3}
            onRelease={() => addFragment(3)}
            onWrite={(line) => writeLine(3, line)}
          />
        )}
      </main>
    </div>
  )
}
