import { FirstShift } from './FirstShift'
import { useShift } from '../stores/useShift'
import { Preferences } from '../os/Preferences'
import { useEffect, useState } from 'react'
import {
  Crosshair,
  Fingerprint,
  Infinity as Endless,
  Settings,
  ChevronRight,
  X,
  RotateCcw,
  LockKeyhole,
  ScanFace,
} from 'lucide-react'
import { useGameStore, type Mode } from '../stores/useGameStore'
import { sound } from '../audio/SoundEngine'

function Title() {
  const o = 'M16 0H83L98 15V86L84 100H15L0 85V16ZM28 22V78H70V22Z'
  return (
    <h1 aria-label="Zero Hour">
      <svg viewBox="-1 0 462 216" fillRule="evenodd" aria-hidden>
        <defs>
          <path id="r" d="M0 0H85L100 15V55L86 69 105 100H72L54 71H29V100H0ZM29 22V49H71V22Z" />
          <g id="title" transform="translate(34 0) skewX(-9)">
            <g fill="#edfbff">
              <path d="M0 0H98V21L44 77H98V100H0V78L55 23H0Z" />
              <path d="M107 0H201V22H136V39H189V60H136V78H201V100H107Z" />
              <use href="#r" x="211" />
              <path transform="translate(323)" d={o + 'M7 92L79 0H94L21 100H6Z'} fillRule="nonzero" />
            </g>
            <g fill="var(--cyan)" transform="translate(0 111)">
              <path d="M0 0H29V38H70V0H98V100H70V61H29V100H0Z" />
              <path transform="translate(108)" d={o} />
              <path d="M216 0H245V77H285V0H314V85L299 100H231L216 85Z" />
              <use href="#r" x="324" />
            </g>
          </g>
          <clipPath id="cuts">
            <path d="M0 36H462V40H0ZM0 173H462V177H0Z" />
          </clipPath>
        </defs>
        <use href="#title" />
        <path fill="var(--base)" d="M0 36H462V40H0ZM0 173H462V177H0Z" />
        <use href="#title" x="-8" clipPath="url(#cuts)" />
      </svg>
    </h1>
  )
}
function Options({ close }: { close: () => void }) {
  const { replay } = useGameStore()
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [close])
  return (
    <div className="veil">
      <section className="panel options" role="dialog" aria-modal="true" aria-label="Settings">
        <h2 className="flex justify-between">
          SETTINGS
          <button autoFocus aria-label="Close settings" onClick={close}>
            <X />
          </button>
        </h2>
        <Preferences />
        <button className="action" onClick={replay}>
          <RotateCcw /> Replay intro
        </button>
        <button className="action primary" onClick={close}>
          Done <ChevronRight />
        </button>
      </section>
    </div>
  )
}
export function Login() {
  const [lesson, teach] = useState(false)
  const { guided, effects, credits, unlockedNights, endings } = useGameStore()
  const high = useShift((s) => s.highScore)
  const [settings, show] = useState(false)
  const [mode, scan] = useState<Mode>()
  useEffect(() => {
    if (!mode) return
    sound.playWindowOpen()
    const beep = setTimeout(() => sound.playCommandSuccess(), 980)
    const done = setTimeout(() => {
      sound.playDoorLock()
      useGameStore.getState().advance('OS_LOGIN', mode)
    }, 1650)
    return () => {
      clearTimeout(beep)
      clearTimeout(done)
    }
  }, [mode])
  return (
    <>
      <section className="login" inert={settings || lesson || !!mode}>
        <div className="eyebrow">
          <i /> INCIDENT RESPONSE SIMULATOR
        </div>
        <Title />
        <div className="actions">
          <button
            className="action primary"
            disabled={!!mode}
            onClick={() => (guided ? teach(true) : scan('Night 1'))}
          >
            <Fingerprint /> Start shift <small>Night 1</small>
            <ChevronRight />
          </button>
          <button className="action" disabled={!!mode} onClick={() => scan('Endless')}>
            <Endless /> Endless mode <ChevronRight />
          </button>
          <button className="action pen" disabled={!!mode} onClick={() => scan('Pen-Test')}>
            <Crosshair /> Ethical hacking <small>Pen-Test</small>
            <ChevronRight />
          </button>
          <button
            className="action"
            disabled={!!mode}
            onClick={() => {
              sound.playWindowOpen()
              show(true)
            }}
          >
            <Settings /> Settings <ChevronRight />
          </button>
        </div>
        {unlockedNights.includes(2) && (
          <button className="chapterTwo" disabled={!!mode} onClick={() => scan('Night 2')}>
            Night 2 · The Glasshouse Hearing <ChevronRight size={17} />
          </button>
        )}
        <label className="guideChoice">
          <input type="checkbox" checked={guided} onChange={(e) => effects({ guided: e.target.checked })} />
          First Shift Guided Hints <span>30s</span>
        </label>
        <div className="identity flex items-center gap-2">
          <LockKeyhole size={13} /> {credits} CR · BEST {high} ·{' '}
          {unlockedNights.length > 1
            ? endings.includes('N2-VICTORY')
              ? 'CAMPAIGN COMPLETE'
              : 'N2 UNLOCKED'
            : 'NIGHT 1'}
        </div>
      </section>
      <aside>
        <span /> GLOBAL MONITOR &nbsp; // &nbsp; LIVE
      </aside>
      {lesson && (
        <FirstShift
          finish={() => {
            teach(false)
            scan('Night 1')
          }}
        />
      )}
      {settings && (
        <Options
          close={() => {
            sound.playKeyClick()
            show(false)
          }}
        />
      )}
      {mode && (
        <div className="veil">
          <div className="panel scan">
            <ScanFace size={98} />
            <h2>VERIFYING BIOMETRICS</h2>
            <div className="progress">
              <div />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
