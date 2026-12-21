import { downloadReport, useCounter } from '../engine/CounterOps'
import { useState } from 'react'
import {
  ShieldCheck,
  ShieldAlert,
  ChevronRight,
  ClipboardList,
  Check,
  LockKeyhole,
  Infinity,
  RotateCcw,
  X,
  Radio,
} from 'lucide-react'
import { useShift, complete } from '../stores/useShift'
import { useMissionStore } from '../stores/useMissionStore'
import { useGameStore } from '../stores/useGameStore'
import { useOSStore } from '../stores/useOSStore'
import { clock } from '../engine/incidents'
import { sound } from '../audio/SoundEngine'
const mmss = (s: number) => clock(s).slice(3)
export function ShiftPanels() {
  const { elapsed, mission: m, actions, clue, clueUntil, highScore } = useShift()
  const [open, show] = useState(false)
  const { focus } = useOSStore()
  const { mode } = useGameStore()
  if (mode === 'Pen-Test') {
    const goal = m.goals.find((g) => !(g.key in actions))
    return (
      <div className="missionbar">
        <ShieldCheck /> Authorized range{' '}
        <button className="objective" onClick={() => focus(goal?.app ?? 'strike')}>
          {goal?.label ?? 'Review complete'} <ChevronRight />
        </button>
        <b>corp-fin-staging · {m.required.filter((k) => k in actions).length}/6</b>
      </div>
    )
  }
  if (mode === 'Endless')
    return (
      <div className="missionbar">
        <Infinity /> Endless triage <span>Classify events in SIEM • Correct +10 / Incorrect −15</span>
        <b>Personal best &nbsp; {highScore}</b>
      </div>
    )
  const act = m.acts.filter((a) => elapsed >= a.at).at(-1)!
  const timer = m.deadlines.find((d) => d.from <= elapsed && elapsed < d.to && !complete(actions, d.required))
  const ready = m.goals.filter((g) => g.at <= elapsed)
  const missed = (key: string) => {
    const [type, id] = key.split(':')
    return type === 'reply'
      ? Object.keys(actions).some((k) => k.startsWith('reply:' + id + ':'))
      : type === 'dismissed'
        ? 'confirmed:' + id in actions
        : type === 'confirmed'
          ? 'dismissed:' + id in actions
          : false
  }
  const left = ready.filter((g) => !(g.key in actions) && (!missed(g.key) || m.required.includes(g.key)))
  const next =
    left.find((g) => timer?.required.includes(g.key)) ??
    left.find((g) => m.required.includes(g.key)) ??
    left[0]
  return (
    <>
      <div className={'missionbar' + (timer ? ' urgent' : '')}>
        {timer ? (
          <>
            <i style={{ width: (100 * (timer.to - elapsed)) / (timer.to - timer.from) + '%' }} />
            <ShieldAlert /> {timer.label} <strong>{mmss(timer.to - elapsed)}</strong>
          </>
        ) : (
          <>
            <Radio /> {act.title}
          </>
        )}
        <button className="objective" onClick={() => (next ? focus(next.app) : show(true))}>
          {next?.label ??
            (elapsed >= m.duration - 35
              ? 'Containment complete • Hold until 06:00'
              : 'Monitor SIEM and Comms for changes')}
          <ChevronRight />
        </button>
        {mode === 'Night 1' && complete(actions, m.required) && (
          <button className="bonus" onClick={() => focus('strike')}>
            {'contained' in actions ? 'S-Rank secured' : 'Bonus • Counter-strike'}
          </button>
        )}
        <button className="brief" onClick={() => show(!open)}>
          <ClipboardList /> Shift brief &nbsp; {m.required.filter((k) => k in actions).length}/
          {m.required.length}
        </button>
      </div>
      {elapsed < clueUntil && (
        <button className="transmission" onClick={() => focus('copilot')}>
          AEGIS / MEMORY FAULT &nbsp; {clue}
        </button>
      )}
      {open && (
        <section className="briefing scroll">
          <button className="closeBrief" aria-label="Close brief" onClick={() => show(false)}>
            <X />
          </button>
          <h2>{m.title}</h2>
          <p>
            Shift ends in {mmss(m.duration - elapsed)}. The clock runs while you review objectives. Verify
            change records before stopping services.
          </p>
          {ready.map((g) => (
            <button
              key={g.key}
              className="task"
              onClick={() => {
                focus(g.app)
                show(false)
              }}
            >
              <strong>
                {g.key in actions ? (
                  <Check />
                ) : missed(g.key) ? (
                  <X />
                ) : m.required.includes(g.key) ? (
                  'REQUIRED'
                ) : (
                  'BONUS'
                )}
              </strong>
              <span>
                <b>{g.label}</b>
                {g.hint}
                {g.command && <code>{g.command}</code>}
              </span>
              <ChevronRight />
            </button>
          ))}
          {clue && <p className="amber">{clue}</p>}
        </section>
      )}
    </>
  )
}
export function Debrief({ retry }: { retry: () => void }) {
  const { ending, reason, mission: m, actions, earned, clue, elapsed } = useShift()
  const { integrity, penalties, score } = useMissionStore()
  const { advance, seconds, mode } = useGameStore()
  const finale = mode === 'Night 2'
  const won = ending === 'VICTORY'
  const lab = useGameStore((s) => s.mode === 'Pen-Test')
  const report = useCounter((s) => s.report)
  const rank = won && !lab && 'contained' in actions
  const threats = m.goals.filter((g) => g.threat)
  const times = threats.filter((g) => g.key in actions).map((g) => Math.max(0, actions[g.key] - g.at))
  const avoided = m.traps.filter((id) => 'dismissed:' + id in actions && !('bad:' + id in actions)).length
  const rows = [
    ['Threats neutralized', times.length + ' / ' + threats.length],
    ['False positives avoided', avoided + ' / ' + m.traps.length],
    [
      'Mean response time',
      times.length ? mmss(Math.round(times.reduce((a, b) => a + b, 0) / times.length)) : '—',
    ],
    ['Facility integrity', integrity + '%'],
    ['Score / penalties', score + ' / ' + -penalties],
    ['Credits earned', '+' + earned],
  ]
  return (
    <section className={'debrief ' + (won ? 'survived' : 'failure')}>
      <div className="reportSheet scroll">
        <div className="reportTop">
          {won ? <ShieldCheck /> : ending === 'FIRED' ? <ShieldAlert /> : <LockKeyhole />} {m.facility} &nbsp;
          / &nbsp; {clock(seconds)} <span>{finale ? 'IR–02' : 'IR–01'}</span>
        </div>
        <p>
          {ending === 'RANSOMWARE'
            ? finale
              ? 'EVIDENCE LOST'
              : 'RANSOMWARE FAILURE'
            : ending === 'FIRED'
              ? finale
                ? 'REMOVED FROM DUTY'
                : 'FIRED • CRITICAL FALSE POSITIVE'
              : rank
                ? 'S-RANK / COUNTER-STRIKE VICTORY'
                : 'VICTORY'}
        </p>
        <h1>
          {lab
            ? 'Assessment complete'
            : won
              ? finale
                ? 'Campaign complete'
                : 'Shift survived'
              : ending === 'FIRED'
                ? 'Access terminated'
                : finale
                  ? 'Case dismissed'
                  : 'Hospital lockout'}
        </h1>
        <p className="reason">{reason}</p>
        {lab ? (
          <>
            <pre className="opsReport">{report}</pre>
            <button className="light" onClick={downloadReport}>
              Save vulnerability report
            </button>
          </>
        ) : (
          <>
            <div className="scoreGrid">
              {rows.map(([k, v]) => (
                <div key={k}>
                  {k}
                  <b>{v}</b>
                </div>
              ))}
            </div>
            <div className="finding">
              <b>{clue ? 'Conspiracy clue unlocked' : 'Archive sealed'}</b>{' '}
              {clue || 'No manifest recovered during ' + mmss(elapsed) + ' of play.'}
            </div>
          </>
        )}
        <div className="endButtons">
          <button
            className="action primary"
            onClick={() => {
              sound.playWindowOpen()
              if (won && mode === 'Night 1') useGameStore.setState({ mode: 'Night 2' })
              retry()
            }}
          >
            <RotateCcw />
            {lab
              ? 'Repeat exercise'
              : finale
                ? won
                  ? 'Replay Night 2'
                  : 'Retry Night 2'
                : won
                  ? 'Start Night 2'
                  : 'Retry Night 1'}
          </button>
          <button className="action" onClick={() => advance('DESKTOP')}>
            Main menu
          </button>
        </div>
      </div>
    </section>
  )
}
