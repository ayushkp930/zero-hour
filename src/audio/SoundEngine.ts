type ToneModule = typeof import('tone')
import { useGameStore } from '../stores/useGameStore'

function build(Tone: ToneModule) {
  const master = new Tone.Gain(0).toDestination()
  const meter = new Tone.Waveform(256)
  master.connect(meter)
  const filter = new Tone.Filter(110, 'lowpass').connect(master)
  const bass = new Tone.Oscillator(46.25, 'sawtooth').connect(filter)
  const beat = new Tone.Oscillator(46.65, 'sine').connect(filter)
  const fifth = new Tone.Oscillator(69.3, 'triangle').connect(filter)
  bass.volume.value = -17
  beat.volume.value = -21
  fifth.volume.value = -23
  bass.start()
  beat.start()
  fifth.start()
  // Schedule envelopes on a fixed graph, including during extended alert storms.
  const voices = Array.from({ length: 12 }, () => {
    const gate = new Tone.Gain(0).connect(master)
    const source = new Tone.Oscillator(440, 'triangle').connect(gate).start()
    return { source, gate, until: 0 }
  })
  const staticGate = new Tone.Gain(0).connect(master)
  const noise = new Tone.Noise('pink').connect(staticGate).start()
  function note(frequency: number, duration: number, at: number) {
    const v = voices.find((slot) => slot.until <= at)
    if (!v) return
    v.until = at + duration + 0.09
    v.source.frequency.setValueAtTime(frequency, at)
    v.gate.gain.setValueAtTime(0, at)
    v.gate.gain.linearRampToValueAtTime(0.14, at + 0.003)
    v.gate.gain.linearRampToValueAtTime(0.042, at + Math.min(0.048, duration))
    v.gate.gain.linearRampToValueAtTime(0, v.until)
  }
  function burst(duration: number, at: number) {
    staticGate.gain.cancelAndHoldAtTime(at)
    staticGate.gain.linearRampToValueAtTime(0.09, at + 0.003)
    staticGate.gain.linearRampToValueAtTime(0.044, at + duration)
    staticGate.gain.linearRampToValueAtTime(0, at + duration + 0.08)
  }
  function sync() {
    const { volume, threatLevel, muted } = useGameStore.getState(),
      f = threatLevel / 100
    master.gain.rampTo(muted ? 0 : volume, 0.08)
    filter.frequency.rampTo(95 + f * 330, 0.45)
    beat.frequency.rampTo(46.65 + f * f * 4, 0.5)
    bass.volume.rampTo(-18 + f * 7, 0.45)
  }
  sync()
  const unsub = useGameStore.subscribe((s, p) => {
    if (s.muted !== p.muted || s.volume !== p.volume || s.threatLevel !== p.threatLevel) sync()
  })
  return {
    Tone,
    note,
    burst,
    meter,
    dispose() {
      unsub()
      for (const { source, gate } of voices) {
        source.dispose()
        gate.dispose()
      }
      for (const node of [noise, staticGate, bass, beat, fifth, filter, meter, master]) node.dispose()
    },
  }
}
class SoundEngine {
  private graph?: ReturnType<typeof build>
  private epoch = 0
  private loading = false
  private lastNoise = 0
  private lastKey = 0
  async unlock() {
    if (this.loading || (this.graph && this.graph.Tone.getContext().state === 'running')) return
    const epoch = this.epoch
    this.loading = true
    try {
      const Tone = await import('tone')
      if (epoch !== this.epoch) return
      await Tone.start()
      if (epoch !== this.epoch) return
      this.graph ??= build(Tone)
      const { scene } = useGameStore.getState()
      if (scene === 'BIOS_BOOT') this.playBiosBeep()
      else if (scene === 'PANIC_CALL') this.playAlertLow()
      else this.playKeyClick()
    } finally {
      this.loading = false
    }
  }
  private notes(hz: number[], duration: number, step = 0.085) {
    if (!this.graph) return
    const at = this.graph.Tone.now()
    hz.forEach((f, i) => this.graph?.note(f, duration, at + i * step))
  }
  playEnding(won: boolean) {
    if (!won) this.playGlitchBurst(0.52)
    this.notes(won ? [220, 330, 440, 554, 659, 880] : [220, 207, 147, 110, 55], 0.48, 0.145)
  }
  playBiosBeep() {
    this.notes([1046, 1568], 0.065)
  }
  playKeyClick() {
    const now = performance.now()
    if (now - this.lastKey < 36) return
    this.lastKey = now
    this.notes([960], 0.012)
  }
  playWindowOpen() {
    this.notes([440, 659], 0.055, 0.05)
  }
  playAlertLow() {
    this.notes([622, 466], 0.13, 0.17)
  }
  playAlertCritical() {
    this.notes([880, 932, 880], 0.14, 0.16)
  }
  playGlitchBurst(duration = 0.23) {
    if (!this.graph) return
    const now = this.graph.Tone.now()
    if (this.graph && now > this.lastNoise + 0.01) {
      this.graph.burst(duration, now)
      this.lastNoise = now
    }
  }
  playCommandSuccess() {
    this.notes([554, 830, 1108], 0.095)
  }
  playRansomwareAlarm() {
    this.notes([440, 622, 440, 622, 440, 622], 0.22, 0.25)
  }
  playSweep() {
    this.notes([277, 370, 554, 740, 1108], 0.045, 0.06)
  }
  playCompute() {
    this.notes([82, 83, 110, 111], 1.2, 0.17)
  }
  playTrap() {
    this.notes([988, 494, 988], 0.09, 0.15)
  }
  playCounterSuccess() {
    this.notes([330, 494, 659, 988, 1318], 0.16, 0.085)
  }
  playDoorLock() {
    this.playGlitchBurst(0.055)
    this.notes([100, 62], 0.09)
  }
  waveform() {
    return this.graph?.meter.getValue()
  }
  dispose() {
    this.epoch++
    this.graph?.dispose()
    this.graph = undefined
    this.lastNoise = 0
  }
}
export const sound = new SoundEngine()
