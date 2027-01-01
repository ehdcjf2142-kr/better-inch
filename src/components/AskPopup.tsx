type Props = {
  question: string
  onClose: () => void
}

export function AskPopup({ question, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center px-5 pb-16 sm:items-center sm:pb-0">
      <button type="button" aria-label="닫기" className="absolute inset-0 bg-[rgb(28_36_51/0.16)]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="작은 일"
        className="relative w-full max-w-sm rounded-[1.6rem] bg-[color-mix(in_srgb,var(--room-bg)_88%,white)] px-6 py-7 text-center shadow-[0_18px_40px_-24px_rgb(28_36_51/0.45)]"
      >
        <p className="font-serif text-[16px] leading-relaxed text-(--room-ink)/90">{question}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 rounded-full px-4 py-1.5 text-sm text-(--room-muted) transition-colors hover:text-(--room-ink)"
        >
          닫기
        </button>
      </div>
    </div>
  )
}
