import { Sparkline } from './Sparkline'
import { Preferences } from '../os/Preferences'
import {
  Activity,
  ShieldCheck,
  TriangleAlert,
  Clock3,
  Settings,
  Volume2,
  VolumeX,
  Power,
  X,
  Bell,
  PanelsTopLeft,
} from 'lucide-react'
import { useEffect } from 'react'
import { useGameStore } from '../stores/useGameStore'
import { useMissionStore } from '../stores/useMissionStore'
import { useOSStore, apps, top } from '../stores/useOSStore'
import { registry } from './registry'
import { clock } from '../engine/incidents'
import { sound } from '../audio/SoundEngine'
export function ThreatHUD({ bpm }: { bpm: number }) {
  const { integrity, score } = useMissionStore()
  const { threatLevel, mode } = useGameStore()
  return (
    <div className="hud backdrop-blur-md">
      <div className="brand">
        <svg width="31" height="34" viewBox="0 0 36 38" fill="currentColor">
          <path d="M18 0 35 7 32 23 18 37 4 23 1 7 6 9 9 21 18 30 27 21 30 9 18 5 10 8 5 5Z M18 9 26 22 18 18 10 22Z" />
        </svg>
        AEGIS-OS <small>v4.2</small>
      </div>
      <div className="station">SOC-07 &nbsp; / &nbsp; {mode}</div>
      <div className="meters">
        <div>
          <ShieldCheck />
          Facility integrity <b>{integrity}%</b>
          <i>
            <em style={{ width: integrity + '%' }} />
          </i>
        </div>
        <div className={threatLevel >= 60 ? 'bad' : 'amber'}>
          <TriangleAlert />
          Threat level <b>{threatLevel}%</b>
          <i>
            <em style={{ width: threatLevel + '%' }} />
          </i>
        </div>
        <div className={bpm >= 110 ? 'bad' : 'rose'}>
          <Activity />
          Stress <b>{bpm} BPM</b>
        </div>
      </div>
      <Sparkline />
      <div className="score">
        Score <b>{score.toString().padStart(3, '0')}</b>
      </div>
    </div>
  )
}
function Toast({ id, message, danger }: { id: number; message: string; danger: boolean }) {
  const dismiss = useOSStore((s) => s.dismiss)
  useEffect(() => {
    const timer = setTimeout(() => dismiss(id), 3600)
    return () => clearTimeout(timer)
  }, [id, dismiss])
  return (
    <button className={danger ? 'bad' : ''} onClick={() => dismiss(id)}>
      <Bell />
      {message}
      <X />
    </button>
  )
}
export function NotificationToast() {
  const queue = useOSStore((s) => s.notifications)
  return (
    <div className="toasts" aria-live="polite">
      {queue.map((n) => (
        <Toast key={n.id} {...n} />
      ))}
    </div>
  )
}
export function Taskbar({ settings, logout }: { settings: () => void; logout: () => void }) {
  const { windows, focus, minimize } = useOSStore()
  const { seconds, volume, effects, mode } = useGameStore()
  const muted = useGameStore((s) => s.muted)
  return (
    <div className="taskbar backdrop-blur-md">
      <div className="launchers">
        {apps.map((id) => {
          const { icon: Icon, title } = registry[id]
          return (
            <button
              key={id}
              title={'Launch ' + title}
              aria-label={'Launch ' + title}
              onClick={() => focus(id)}
            >
              <Icon />
            </button>
          )
        })}
      </div>
      <div className="tabs">
        {apps.map((id) => {
          const { title, icon: Icon } = registry[id],
            active = top(windows) === id
          return (
            windows[id] && (
              <button
                key={id}
                title={title}
                className={active ? 'selected' : ''}
                onClick={() => (active ? minimize(id) : focus(id))}
              >
                <Icon />
                {title}
              </button>
            )
          )
        })}
      </div>
      <button
        title="Show desktop"
        onClick={() =>
          apps.forEach((id) => {
            if (windows[id] && !windows[id]?.minimized) minimize(id)
          })
        }
      >
        <PanelsTopLeft />
      </button>
      <button
        title={!muted && volume ? 'Mute' : 'Unmute'}
        onClick={() => {
          effects({ muted: !muted, volume: volume || 0.6 })
        }}
      >
        {!muted && volume ? <Volume2 /> : <VolumeX />}
      </button>
      <button title="Settings" onClick={settings}>
        <Settings />
      </button>
      <div className="shift">
        <Clock3 />
        Shift <b>{clock(seconds)}</b> / {mode.startsWith('Night') ? '06:00' : '∞'}
      </div>
      <button title="Sign out" onClick={logout}>
        <Power />
      </button>
    </div>
  )
}
export function Modal({ kind, close }: { kind: 'settings' | 'logout'; close: () => void }) {
  const { advance } = useGameStore()
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [close])
  return (
    <div className="veil">
      <div className="panel options" role="dialog" aria-modal="true">
        <h2 className="flex justify-between">
          {kind === 'settings' ? 'SETTINGS' : 'END SHIFT?'}
          <button autoFocus onClick={close}>
            <X />
          </button>
        </h2>
        {kind === 'settings' ? (
          <>
            <Preferences />
            <button className="action primary" onClick={close}>
              Done
            </button>
          </>
        ) : (
          <>
            <p className="mt-6">Signing out clears this shift’s evidence and progress.</p>
            <button className="choice" onClick={close}>
              Cancel
            </button>
            <button
              className="choice bad"
              onClick={() => {
                sound.playDoorLock()
                advance('DESKTOP')
              }}
            >
              Sign out
            </button>
          </>
        )}
      </div>
    </div>
  )
}
