import { useEffect, useState, useRef } from 'react'
import { LockKeyhole, PhoneOff, TriangleAlert } from 'lucide-react'
import { useGameStore } from '../stores/useGameStore'
import { sound } from '../audio/SoundEngine'

const logs = [
  'UEFI runtime services initialized',
  'TPM 2.0 present',
  'Loading AEGIS kernel 6.8.12',
  'Verifying initramfs digest',
  'Mounted root volume /dev/mapper/os',
  'Started audit subsystem',
  'Restored persistent journal',
  'Loading endpoint sensor',
  'Comparing syscall table with trusted baseline',
  'WARN  Unsigned kernel hook detected',
  'WARN  Possible rootkit activity • integrity check failed',
  'Preserving volatile evidence',
  'Restricted session policy applied',
  'Started incident telemetry relay',
  'Syncing UTC clock',
  'Network interface enp2s0 up',
  'Restoring operator session SOC-07',
  'Opening global monitor',
]
function useSequence(duration: number, delay: number) {
  const [ms, set] = useState(0)
  useEffect(() => {
    const { scene, advance } = useGameStore.getState()
    const start = performance.now()
    const timer = setInterval(() => set(performance.now() - start), 45)
    function skip() {
      if (performance.now() - start >= delay) advance(scene)
    }
    const key = (e: KeyboardEvent) => {
      if (!e.repeat && ['Escape', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        skip()
      }
    }
    const end = setTimeout(() => advance(scene), duration)
    window.addEventListener('keydown', key)
    return () => {
      clearInterval(timer)
      clearTimeout(end)
      window.removeEventListener('keydown', key)
    }
  }, [duration, delay])
  return ms
}
export function Boot() {
  const ms = useSequence(4600, 1000)
  const count = Math.min(logs.length, 1 + Math.floor(ms / 193))
  useEffect(() => {
    if (count === 10) sound.playAlertLow()
    else if (count === 1 || count === 16) sound.playBiosBeep()
    else sound.playKeyClick()
  }, [count])
  return (
    <section className="boot">
      <h2>AEGIS-OS &nbsp; / &nbsp; SECURE BOOT</h2>
      {logs.slice(0, count).map((line, i) => (
        <p key={line} className={line.startsWith('WARN') ? 'warn' : ''}>
          <span>[{(i * 0.193).toFixed(4)}]</span> {line}
        </p>
      ))}
      <div className="progress">
        <div style={{ width: ms / 46 + '%' }} />
      </div>
      <button
        className="skip"
        disabled={ms < 1000}
        onClick={() => useGameStore.getState().advance('BIOS_BOOT')}
      >
        {ms < 1000 ? 'INITIALIZING' : '[ SPACE ]  SKIP BOOT'}
      </button>
      <small>CLICK OR PRESS A KEY FOR AUDIO</small>
    </section>
  )
}
export function GlobeIntro() {
  const ms = useSequence(7000, 0)
  return (
    <section className="monitor">
      <h2>GLOBAL THREAT MONITOR</h2>
      <p>ACTIVE SENSORS &nbsp; 1,284</p>
      <p>EVENTS / SEC &nbsp; &nbsp; {7826 + Math.floor(62 * Math.sin(Math.floor(ms / 250)))}</p>
      <p className="red">CRITICAL &nbsp; &nbsp; &nbsp; &nbsp; {12 + Math.floor(ms / 940)}</p>
      <button className="skip" onClick={() => useGameStore.getState().advance('INTRO_GLOBE')}>
        [ SPACE ] SKIP
      </button>
    </section>
  )
}
function Wave() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    let id = 0
    function draw(t: number) {
      const samples = sound.waveform()
      ctx.clearRect(0, 0, 480, 54)
      ctx.fillStyle = '#00f0ff'
      for (let i = 0; i < 120; i++) {
        const amp = samples ? Math.abs(samples[i * 2]) * 8 : 0.025
        const h = 1 + Math.min(25, amp * 42 * (0.6 + 0.4 * Math.sin(i * 31 + t * 0.014)))
        ctx.fillRect(i * 4, 27 - h, 2, h * 2)
      }
      id = requestAnimationFrame(draw)
    }
    draw(0)
    return () => cancelAnimationFrame(id)
  }, [])
  return <canvas className="wave" width="480" height="54" ref={ref} />
}
const script = [
  'Listen. I’m the analyst on the last shift.',
  'They’re already inside our network.',
  'The logs were wiped. Check the backup relay.',
  'Wait. Someone’s at the door—',
]
export function Call() {
  const ms = useSequence(10000, 0)
  const { effects, advance } = useGameStore()
  const line = Math.floor(ms / 2350),
    cut = ms >= 9400
  const chars = Math.floor((ms % 2350) / 38)
  useEffect(() => {
    sound.playGlitchBurst()
    sound.playAlertCritical()
  }, [])
  useEffect(() => {
    if (line > 0 && line < 4) sound.playAlertLow()
  }, [line])
  useEffect(() => {
    if (chars % 3 === 0 && chars < (script[line]?.length ?? 0)) sound.playKeyClick()
  }, [chars, line])
  useEffect(() => {
    if (cut) sound.playGlitchBurst(0.56)
  }, [cut])
  const level = cut || ms < 450 ? 1 : ms % 2350 < 130 ? 0.36 : 0.024
  useEffect(() => effects({ glitchIntensity: level }), [level, effects])
  return (
    <div className="veil">
      <section
        className={'call panel' + (cut ? ' cutoff' : '')}
        role="dialog"
        aria-label="Encrypted incoming call"
      >
        <h2 className="flex items-center gap-3">
          <LockKeyhole size={17} /> ENCRYPTED INCOMING CALL
        </h2>
        <div className="video">
          <div />
          <span>CAM 02 &nbsp; / &nbsp; SHIFT A</span>
        </div>
        <Wave />
        <p aria-live="off">{cut ? '[ SIGNAL LOST ]' : script[line]?.slice(0, chars)}_</p>
        <div className="flex justify-between items-center">
          <span className="warn flex gap-2">
            <TriangleAlert size={15} /> UNSTABLE LINK
          </span>
          <button
            onClick={() => {
              sound.playGlitchBurst()
              advance('PANIC_CALL')
            }}
          >
            <PhoneOff size={15} /> DISCONNECT
          </button>
        </div>
      </section>
    </div>
  )
}
