// 외부 오디오 파일 없이 Web Audio API 로만 합성하는 맑은 사운드 엔진.
// 모든 소리는 부드러운 envelope 를 거쳐 master → 저역 통과 필터 → 컴프레서로 나가며,
// 약간의 합성 잔향(convolver)을 섞어 전시실 같은 공간감을 준다.

const STORAGE_KEY = 'better-inch:sound'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let enabled = readEnabled()
const activeBreezes = new Set<SlideBreeze>()
const activeWaters = new Set<StayWater>()

function readEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

export function isSoundEnabled(): boolean {
  return enabled
}

export function setSoundEnabled(on: boolean): void {
  enabled = on
  if (!on) {
    activeBreezes.forEach((b) => b.stop())
    activeWaters.forEach((water) => water.stop())
  }
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // 저장이 막힌 환경에서도 현재 세션에서는 동작하도록 무시
  }
}

function makeImpulse(c: AudioContext, seconds: number, decayPower: number): AudioBuffer {
  const length = Math.floor(c.sampleRate * seconds)
  const buffer = c.createBuffer(2, length, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decayPower)
    }
  }
  return buffer
}

function getContext(): AudioContext | null {
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()

    master = ctx.createGain()
    master.gain.value = 0.55

    const softener = ctx.createBiquadFilter()
    softener.type = 'lowpass'
    softener.frequency.value = 6500
    softener.Q.value = 0.5

    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -20
    compressor.knee.value = 24
    compressor.ratio.value = 3
    compressor.attack.value = 0.01
    compressor.release.value = 0.3

    const reverb = ctx.createConvolver()
    reverb.buffer = makeImpulse(ctx, 2.8, 2.6)
    const wet = ctx.createGain()
    wet.gain.value = 0.3

    master.connect(softener)
    softener.connect(compressor)
    softener.connect(reverb)
    reverb.connect(wet)
    wet.connect(compressor)
    compressor.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** 브라우저 자동재생 제한 때문에, 첫 사용자 입력 시점에 AudioContext 를 만들고 resume 한다. */
export function installAudioUnlock(): void {
  const unlock = () => {
    getContext()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

type Voice = {
  freq: number
  gain: number
  decay: number
  attack?: number
  delay?: number
  type?: OscillatorType
  detune?: number
  glideTo?: number
  glideTime?: number
}

function voice(c: AudioContext, out: AudioNode, v: Voice): void {
  const attack = v.attack ?? 0.005
  const t = c.currentTime + 0.01 + (v.delay ?? 0)
  const end = t + attack + v.decay

  const osc = c.createOscillator()
  osc.type = v.type ?? 'sine'
  osc.detune.value = v.detune ?? 0
  osc.frequency.setValueAtTime(v.freq, t)
  if (v.glideTo) osc.frequency.exponentialRampToValueAtTime(v.glideTo, t + (v.glideTime ?? 0.08))

  const env = c.createGain()
  env.gain.setValueAtTime(0.0001, t)
  env.gain.linearRampToValueAtTime(v.gain, t + attack)
  env.gain.exponentialRampToValueAtTime(0.0001, end)

  osc.connect(env)
  env.connect(out)
  osc.start(t)
  osc.stop(end + 0.05)
}

function play(build: (c: AudioContext, out: AudioNode) => void): void {
  if (!enabled) return
  const c = getContext()
  if (!c || !master) return
  build(c, master)
}

/** 1번 실험: 따뜻하고 맑은 윈드차임 상승 화음 (Cmaj9 아르페지오) */
export function playGoldenChime(): void {
  play((c, out) => {
    voice(c, out, { freq: hz(72), gain: 0.03, attack: 0.03, decay: 1.9 })
    ;[84, 88, 91, 95, 98].forEach((note, i) => {
      const delay = i * 0.085
      const f = hz(note)
      // 고음역은 귀에 민감하므로 위로 갈수록 미세하게 힘을 빼서 편안한 울림을 유지한다.
      const taper = 1 - i * 0.06
      voice(c, out, { freq: f, gain: 0.033 * taper, attack: 0.005, decay: 1.65, delay })
      voice(c, out, { freq: f, gain: 0.012 * taper, attack: 0.005, decay: 1.35, delay, detune: 7 })
      voice(c, out, { freq: f * 2.76, gain: 0.0055 * taper, attack: 0.003, decay: 0.42, delay })
    })
  })
}

/** 2번 실험: 깊고 포근한 피아노·목관 공명 화음 (Fmaj9) */
export function playHoldComplete(): void {
  play((c, out) => {
    voice(c, out, { freq: hz(41), gain: 0.045, attack: 0.06, decay: 3.0 })
    ;[53, 60, 64, 67, 69].forEach((note, i) => {
      voice(c, out, {
        freq: hz(note),
        gain: 0.038,
        type: 'triangle',
        attack: 0.012,
        decay: 2.6,
        delay: i * 0.032,
      })
    })
    ;[69, 72].forEach((note) => {
      voice(c, out, { freq: hz(note), gain: 0.025, attack: 0.28, decay: 2.2, delay: 0.08 })
    })
  })
}

/** 3번 실험: 청량한 물방울 두 방울 + 싱잉볼 해방감 울림 */
export function playSlideClear(): void {
  play((c, out) => {
    voice(c, out, { freq: 900, glideTo: 1850, glideTime: 0.075, gain: 0.031, attack: 0.005, decay: 0.19 })
    voice(c, out, {
      freq: 1180,
      glideTo: 2300,
      glideTime: 0.065,
      gain: 0.024,
      attack: 0.005,
      decay: 0.16,
      delay: 0.12,
    })
    const base = hz(74)
    const partials = [
      { ratio: 1, gain: 0.042, decay: 3.4 },
      { ratio: 2.76, gain: 0.014, decay: 2.3 },
      { ratio: 5.4, gain: 0.005, decay: 1.15 },
    ]
    partials.forEach(({ ratio, gain, decay }) => {
      for (const detune of [-4, 4]) {
        voice(c, out, { freq: base * ratio, gain: gain / 2, attack: 0.022, decay, delay: 0.16, detune })
      }
    })
  })
}

let noiseBuffer: AudioBuffer | null = null

function getNoise(c: AudioContext): AudioBuffer {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  return noiseBuffer
}

export type SlideBreeze = {
  update: (progress: number, speed: number) => void
  stop: () => void
}

/** 3번 실험: 카드가 스치는 듯한 극저음량 바람결. 밀수록 필터가 열리고, 빠르게 밀수록 살짝 커진다. */
export function startSlideBreeze(): SlideBreeze | null {
  if (!enabled) return null
  const c = getContext()
  if (!c || !master) return null

  const src = c.createBufferSource()
  src.buffer = getNoise(c)
  src.loop = true

  const highpass = c.createBiquadFilter()
  highpass.type = 'highpass'
  highpass.frequency.value = 180

  const lowpass = c.createBiquadFilter()
  lowpass.type = 'lowpass'
  lowpass.frequency.value = 380
  lowpass.Q.value = 0.45

  const gain = c.createGain()
  gain.gain.value = 0

  src.connect(highpass)
  highpass.connect(lowpass)
  lowpass.connect(gain)
  gain.connect(master)
  src.start()

  let stopped = false
  const breeze: SlideBreeze = {
    update(progress, speed) {
      if (stopped || !enabled) return
      const t = c.currentTime
      lowpass.frequency.setTargetAtTime(380 + progress ** 1.3 * 1270, t, 0.09)
      gain.gain.setTargetAtTime(Math.min(0.005 + progress * 0.01 + Math.min(speed, 1.4) * 0.02, 0.036), t, 0.1)
    },
    stop() {
      if (stopped) return
      stopped = true
      activeBreezes.delete(breeze)
      const t = c.currentTime
      gain.gain.cancelScheduledValues(t)
      gain.gain.setTargetAtTime(0, t, 0.1)
      src.onended = () => {
        src.disconnect()
        highpass.disconnect()
        lowpass.disconnect()
        gain.disconnect()
      }
      try {
        src.stop(t + 0.65)
      } catch {
        // 이미 정지된 경우 무시
      }
    },
  }
  activeBreezes.add(breeze)
  return breeze
}

export type StayWater = {
  stop: () => void
}

/** 머묾: 시간이 흐르는 듯한 낮은 물소리. 소리 버튼이 꺼지면 멈춘다. */
export function startStayWater(): StayWater | null {
  if (!enabled) return null
  const c = getContext()
  if (!c || !master) return null

  const src = c.createBufferSource()
  src.buffer = getNoise(c)
  src.loop = true

  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 520
  band.Q.value = 0.7

  const lowpass = c.createBiquadFilter()
  lowpass.type = 'lowpass'
  lowpass.frequency.value = 900

  const gain = c.createGain()
  gain.gain.value = 0

  const lfo = c.createOscillator()
  lfo.type = 'sine'
  lfo.frequency.value = 0.07
  const lfoGain = c.createGain()
  lfoGain.gain.value = 0.006

  src.connect(band)
  band.connect(lowpass)
  lowpass.connect(gain)
  gain.connect(master)
  lfo.connect(lfoGain)
  lfoGain.connect(gain.gain)
  src.start()
  lfo.start()
  gain.gain.setTargetAtTime(0.014, c.currentTime, 0.8)

  let stopped = false
  const water: StayWater = {
    stop() {
      if (stopped) return
      stopped = true
      activeWaters.delete(water)
      const t = c.currentTime
      gain.gain.cancelScheduledValues(t)
      gain.gain.setTargetAtTime(0, t, 0.2)
      try {
        src.stop(t + 0.8)
        lfo.stop(t + 0.8)
      } catch {
        // 이미 정지된 경우 무시
      }
    },
  }
  activeWaters.add(water)
  return water
}

/** 책갈피 전환·버튼용 극도로 절제된 부드러운 터치음 */
export function playSoftTick(): void {
  play((c, out) => {
    voice(c, out, { freq: 1320, gain: 0.016, attack: 0.002, decay: 0.055 })
    voice(c, out, { freq: 2640, gain: 0.004, attack: 0.002, decay: 0.028 })
  })
}
