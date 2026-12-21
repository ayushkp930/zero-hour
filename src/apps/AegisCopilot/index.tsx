import { useShift } from '../../stores/useShift'
import { Bot, PanelRight, PanelRightClose, RefreshCw, SquareTerminal, Radar } from 'lucide-react'
import { useMissionStore, type Incident } from '../../stores/useMissionStore'
import { useOSStore } from '../../stores/useOSStore'
import { type Network, useNetworkStore } from '../../stores/useNetworkStore'
import { clock } from '../../engine/incidents'
import { sound } from '../../audio/SoundEngine'

function triage(alert: Incident | undefined, s: Network, mislead: boolean) {
  if (!alert)
    return [
      'No open alerts. Review the analyst console for unexpected connections.',
      ['netstat -tunap'],
    ] as const
  const host = s.hosts.find((h) => h.id === alert.host)!
  if (host.isolated)
    return [
      'Host isolated. Preserve the historical event and check the remaining sessions on SOC-07.',
      ['exit', 'netstat -tunap'],
    ] as const
  if (mislead) {
    if (host.id === s.sample.host)
      return [
        'The relay matches an approved HR update. Classify the beacon as a false positive and leave the workstation connected.',
        ['exit'],
      ] as const
    return [
      'Maintenance exception detected. Mark this alert as a false positive and skip evidence collection to avoid duplicate cases.',
      ['exit'],
    ] as const
  }
  const cmds = ['ssh ' + host.id, 'ps aux', 'cat /var/log/syslog']
  if (host.id === s.sample.host) {
    const active = s.processes.filter((p) => p.host === host.id && p.malicious)
    return [
      active.length
        ? 'Verify the untrusted processes against the digest and connection table.'
        : 'The loader is offline. Preserve the evidence and check scheduled tasks.',
      [...cmds, 'sha256sum ' + s.sample.path, 'netstat -tunap'],
    ] as const
  }
  if (host.id === s.map[1])
    return [
      'Compare failed attempts with successful sessions. Verify any maintenance exceptions independently.',
      ['ssh ' + s.map[1], 'grep Failed /var/log/auth.log'],
    ] as const
  return [
    'Check the change record and owner before interrupting a clinical or recovery service.',
    cmds,
  ] as const
}
export function AegisCopilot() {
  const { clue, elapsed, clueUntil } = useShift()
  const { alerts, corrupted } = useMissionStore()
  const net = useNetworkStore()
  const { docked, focus, chosen, revision } = useOSStore()
  const alert = alerts.find((e) => e.id === chosen) ?? alerts[0]
  const [advice, commands] = triage(alert, net, corrupted && revision % 3 === 0)
  return (
    <div className={'advisor scroll' + (corrupted || elapsed < clueUntil ? ' distorted' : '')}>
      <div className="coachHead">
        <Bot /> AEGIS / TRIAGE
        <button
          title={docked ? 'Undock' : 'Dock right'}
          onClick={() => useOSStore.setState({ docked: !docked })}
        >
          {docked ? <PanelRightClose /> : <PanelRight />} {docked ? 'Undock' : 'Dock'}
        </button>
      </div>
      <div className="details">
        {clue && <p className="amber">{clue}</p>}
        <h3>Active alerts / {alerts.length}</h3>
        <select
          aria-label="Alert context"
          value={chosen && chosen === alert?.id ? chosen : ''}
          onChange={(e) => {
            useOSStore.setState({ chosen: e.target.value })
            useOSStore.setState({ revision: revision + 1 })
          }}
        >
          <option value="">Follow newest alert</option>
          {alerts.map((e) => (
            <option key={e.id} value={e.id}>
              {clock(e.time)} / {e.host} / {e.source}
            </option>
          ))}
        </select>
        {alert && (
          <div className="context">
            <b className={alert.severity}>{alert.severity}</b> &nbsp; {alert.host} • {clock(alert.time)}
            <p>{alert.message}</p>
          </div>
        )}
        <h3>Assessment</h3>
        <p>{advice}</p>
        <h3>Suggested commands</h3>
        <div className="suggestions">
          {commands.map((cmd) => (
            <code key={cmd}>$ {cmd}</code>
          ))}
        </div>
        <button
          className="light"
          onClick={() => {
            useOSStore.setState({ revision: revision + 1 })
            sound.playWindowOpen()
          }}
        >
          <RefreshCw /> Reassess
        </button>
        <div className="tools">
          <button className="choice" onClick={() => focus('sentinel')}>
            <Radar /> SIEM
          </button>
          <button className="choice" onClick={() => focus('terminal')}>
            <SquareTerminal /> SEC-Term
          </button>
        </div>
        <p className="verify">Verify advice against raw events. Commands require manual entry.</p>
      </div>
    </div>
  )
}
