import type { Room } from '../rooms'

export function RoomIntro({ room }: { room: Room }) {
  return (
    <>
      <p className="text-[11px] tracking-[0.3em] text-(--room-muted) uppercase">
        Room 0{room.id} · {room.keyword}
      </p>

      <h2 className="mt-6 font-serif text-3xl leading-snug font-normal short:mt-3 sm:text-[2.6rem] short:sm:text-[1.9rem]">
        {room.title}
      </h2>

      <p className="mt-5 font-serif text-[15px] leading-relaxed text-(--room-muted) short:mt-2">
        {room.description}
      </p>
    </>
  )
}
