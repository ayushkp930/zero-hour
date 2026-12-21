import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useMissionStore } from '../stores/useMissionStore'
import { useNetworkStore } from '../stores/useNetworkStore'
import { useOSStore } from '../stores/useOSStore'
import { feedback, risk } from '../engine/incidents'
import { sound } from '../audio/SoundEngine'
import { Camera } from './Camera'
import { useShift } from '../stores/useShift'
import { useGameStore } from '../stores/useGameStore'
export function CommsAndCctv() {
  const { mission, elapsed } = useShift()
  const endless = useGameStore((s) => s.mode === 'Endless')
  const threads = mission.threads.filter((t) => t.at <= elapsed || endless)
  const [index, select] = useState(0)
  const { replies, respond } = useMissionStore()
  const { cctv, update } = useNetworkStore()
  const thread = threads[index],
    reply = replies[thread.id]
  return (
    <div className="comms scroll">
      <div className="surveillance">
        <Camera />
        <button
          className="lock"
          disabled={(!endless && !cctv.motion) || cctv.locked || cctv.server === 'offline'}
          onClick={() => {
            update({ cctv: { ...cctv, locked: true, motion: false } })
            sound.playDoorLock()
            risk(-8)
            useOSStore.getState().notify('Server room • Biometric doors locked')
          }}
        >
          <LockKeyhole />
          {cctv.server === 'offline'
            ? 'Camera network offline'
            : cctv.locked
              ? 'Biometric doors locked'
              : !endless && !cctv.motion
                ? 'Lock biometric doors • Standby'
                : 'Lock biometric doors'}
        </button>
      </div>
      <div className="chat">
        <h3>
          <ShieldCheck /> Encrypted team chat
        </h3>
        <div className="filters">
          {threads.map(({ id }, i) => (
            <button className={index === i ? 'selected' : ''} key={id} onClick={() => select(i)}>
              {id}
              {!(id in replies) && <i />}
            </button>
          ))}
        </div>
        <p>
          <b>{thread.name}</b> &nbsp; {thread.text}
        </p>
        {reply === undefined ? (
          <div className="responses">
            {thread.options.map((option, i) => (
              <button
                key={option}
                onClick={() => {
                  const good = i === thread.correct
                  respond(thread.id, i, good)
                  feedback(good, good ? 'Safe response • +10' : 'Security breach • −15')
                }}
              >
                {option}
              </button>
            ))}
          </div>
        ) : (
          <>
            <p className="aqua">You / {thread.options[reply]}</p>
            <p className={reply === thread.correct ? '' : 'bad'}>
              {reply === thread.correct
                ? thread.reply
                : 'Unsafe response recorded. Facility integrity reduced.'}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
