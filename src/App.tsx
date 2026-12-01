import { useState } from 'react'
import { ComparisonStrip } from './components/ComparisonStrip'
import { Header } from './components/Header'
import { MemoDrawer } from './components/MemoDrawer'
import { GrowthRoom } from './components/rooms/GrowthRoom'
import { LightRoom } from './components/rooms/LightRoom'
import { ReleaseRoom } from './components/rooms/ReleaseRoom'
import { useLocalStorage } from './hooks/useLocalStorage'
import { ROOMS, roomStyle, type RoomId } from './rooms'
import { createFragment, EMPTY_TRACES } from './traces'
import { isSoundEnabled, playSoftTick, setSoundEnabled } from './utils/soundEngine'

export default function App() {
  const [activeRoom, setActiveRoom] = useState<RoomId>(1)
  const [soundOn, setSoundOn] = useState(isSoundEnabled)
  const [memoOpen, setMemoOpen] = useState(false)
  const [traces, setTraces] = useLocalStorage('better-inch:traces', EMPTY_TRACES)

  const room = ROOMS.find((r) => r.id === activeRoom)!

  const addFragment = (id: RoomId, phrase: string) =>
    setTraces((t) => ({ ...t, [id]: [...t[id], createFragment(phrase)] }))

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

  const toggleMemo = () => {
    playSoftTick()
    setMemoOpen((v) => !v)
  }

  return (
    <div style={roomStyle(room)} className="room-stage relative flex min-h-svh flex-col overflow-hidden">
      <div aria-hidden className="ambient-glow pointer-events-none absolute inset-0" />

      <Header
        activeRoom={activeRoom}
        onSelectRoom={selectRoom}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        memoOpen={memoOpen}
        onToggleMemo={toggleMemo}
      />

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 pt-6 pb-32 short:pt-3 sm:px-6 sm:pt-8 sm:pb-32">
        {activeRoom === 1 && (
          <LightRoom room={room} fragments={traces[1]} onReserve={(phrase) => addFragment(1, phrase)} />
        )}
        {activeRoom === 2 && (
          <GrowthRoom room={room} fragments={traces[2]} onGrow={(phrase) => addFragment(2, phrase)} />
        )}
        {activeRoom === 3 && (
          <ReleaseRoom room={room} fragments={traces[3]} onRelease={(phrase) => addFragment(3, phrase)} />
        )}
      </main>

      <ComparisonStrip activeRoom={activeRoom} traces={traces} onSelectRoom={selectRoom} suppressed={memoOpen} />
      <MemoDrawer
        activeRoom={activeRoom}
        open={memoOpen}
        onToggle={toggleMemo}
        onClose={() => setMemoOpen(false)}
        onResetTraces={() => setTraces(EMPTY_TRACES)}
      />
    </div>
  )
}
