import { useEffect, useState } from 'react'
import { ComparisonStrip } from './components/ComparisonStrip'
import { Header } from './components/Header'
import { MemoDrawer } from './components/MemoDrawer'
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
  const [memoOpen, setMemoOpen] = useState(false)
  const [traces, setTraces] = useLocalStorage('better-inch:traces', EMPTY_TRACES)
  const [memos, setMemos] = useLocalStorage('better-inch:memos', EMPTY_MEMOS)

  const room = ROOMS.find((r) => r.id === activeRoom)!

  useEffect(() => {
    setTraces((current) => withoutLegacyPhrases(current))
  }, [setTraces])

  const addFragment = (id: RoomId) =>
    setTraces((t) => ({ ...t, [id]: [...t[id], createFragment(latestLine(memos[memoKey(id)]))] }))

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
          <LightRoom room={room} fragments={traces[1]} memo={memos.room1} onReserve={() => addFragment(1)} />
        )}
        {activeRoom === 2 && (
          <GrowthRoom room={room} fragments={traces[2]} memo={memos.room2} onGrow={() => addFragment(2)} />
        )}
        {activeRoom === 3 && (
          <ReleaseRoom room={room} fragments={traces[3]} memo={memos.room3} onRelease={() => addFragment(3)} />
        )}
      </main>

      <ComparisonStrip
        activeRoom={activeRoom}
        traces={traces}
        memos={memos}
        onSelectRoom={selectRoom}
        suppressed={memoOpen}
      />
      <MemoDrawer
        activeRoom={activeRoom}
        open={memoOpen}
        memos={memos}
        onMemosChange={setMemos}
        onToggle={toggleMemo}
        onClose={() => setMemoOpen(false)}
        onResetTraces={() => setTraces(EMPTY_TRACES)}
      />
    </div>
  )
}
