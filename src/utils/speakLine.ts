import { isSoundEnabled } from './soundEngine'

function koreanVoice(): SpeechSynthesisVoice | undefined {
  return window.speechSynthesis
    ?.getVoices()
    .find((voice) => voice.lang.toLowerCase().startsWith('ko'))
}

/** 한국어 목소리가 있을 때만 한 줄을 조용히 읽는다. 없으면 아무 말도 하지 않는다. */
export function speakQuietly(text: string): void {
  const synth = window.speechSynthesis
  if (!synth || !text || !isSoundEnabled()) return

  const voice = koreanVoice()
  if (!voice) return
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.voice = voice
  utterance.lang = voice.lang
  utterance.rate = 0.92
  utterance.volume = 0.42
  synth.speak(utterance)
}

export function stopSpeaking(): void {
  window.speechSynthesis?.cancel()
}
