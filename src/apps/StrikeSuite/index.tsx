import { useState } from 'react'
import { Radar, ShieldCheck, Orbit, FileDown, RadioTower, Check, ArrowRight, ScanLine } from 'lucide-react'
import {
  useCounter,
  deploy,
  runOp,
  findings,
  finishReport,
  downloadReport,
  authorized,
} from '../../engine/CounterOps'
import { useShift, record } from '../../stores/useShift'
import { useOSStore } from '../../stores/useOSStore'
import { useGameStore } from '../../stores/useGameStore'
import { useNetworkStore } from '../../stores/useNetworkStore'
import { sound } from '../../audio/SoundEngine'
export function StrikeSuite() {
  const { job, ticket, progress, origin, zone, report } = useCounter()
  const { actions, mission } = useShift()
  const net = useNetworkStore()
  const lab = useGameStore((s) => s.mode === 'Pen-Test')
  const { focus, notify } = useOSStore()
  const zones = [...new Set(net.hosts.slice(1).map((h) => h.subnet))]
  const [area, choose] = useState(zones.find((z) => z === 'Office' || z === 'Staging') ?? zones[0])
  const steps = ['Scope', 'Inventory', 'WireTrace', 'Escrow', 'Containment', lab ? 'Report' : 'Review']
  const allowed = authorized()
  const step = !allowed
    ? 0
    : !('survey' in actions)
      ? 1
      : !ticket
        ? 2
        : !('recovered' in actions)
          ? 3
          : !('contained' in actions)
            ? 4
            : 5
  const target = lab ? 'corp-fin-staging' : 'Relay archive / 07'
  const advance = () => {
    if (step === 0) {
      if (lab) {
        record('scope')
        sound.playCommandSuccess()
      } else focus('netmap')
    } else if (step === 1) runOp('survey')
    else if (step === 2) focus('wire')
    else if (step === 3) runOp('recover-key')
    else if (step === 4) runOp('counter-op')
    else if (!lab) focus('wire')
    else if (report) downloadReport()
    else finishReport()
  }
  const messages = [
    lab
      ? 'Authorization covers corp-fin-staging only. Review the synthetic export and submit a remediation report.'
      : useGameStore.getState().mode === 'Night 2'
        ? 'Court order 17B • Counter-ops suspended. Follow the shift brief to preserve evidence.'
        : 'Complete all required containment objectives to release the archived exchange.',
    'Compare the recorded service inventory with the approved retention policy.',
    'Filter C2 traffic. Select an escrow exchange and pin its receipt to this case.',
    'Receipt ' + ticket + ' matches the recovery vault. Retrieve the escrowed test key.',
    'Recovery key AEGIS-K7 released. Revoke the simulated export while preserving the original evidence.',
    report
      ? 'Report ready for export.'
      : lab
        ? 'Validation complete. The test replica is retired. Generate your final report.'
        : 'Replica removed. S-rank secured on successful handover.',
  ]
  const labels = [
    lab ? 'Accept scope' : 'Open NetMap',
    'Review inventory',
    'Open WireTrace',
    'Recover escrow key',
    'Revoke replica',
    !lab ? 'Review trace' : report ? 'Save report' : 'Generate report',
  ]
  const percent = job ? progress : Math.round((step / 5) * 100)
  return (
    <div className="strikeApp scroll">
      <div className="opsIntro">
        <div>
          <h3>{lab ? 'Authorized exercise' : 'Counter-ops'} &nbsp; / &nbsp; 07</h3>
          <h2>{target}</h2>
        </div>
        <span>
          <ShieldCheck /> Offline range
        </span>
      </div>
      <div className="checkpoints">
        {steps.map((s, i) => (
          <div key={s} className={i < step ? 'done' : i === step ? 'now' : ''}>
            {i < step ? <Check /> : '0' + (i + 1)} {s}
          </div>
        ))}
      </div>
      <div className="operation">
        <div className="dial">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="51" />
            <circle cx="60" cy="60" r="51" pathLength="100" strokeDasharray={percent + ' 100'} />
          </svg>
          <Radar />
          <b>{percent}%</b>
        </div>
        <div>
          <h3>{job ?? steps[step]}</h3>
          <p>{messages[step]}</p>
          <button className="light" disabled={!!job} onClick={advance}>
            {report ? <FileDown /> : <ScanLine />}
            {job ? 'Processing…' : labels[step]}
            <ArrowRight />
          </button>
        </div>
      </div>
      <div className="opsGrid">
        <div className="recordList">
          <h3>
            <Orbit /> Service review
          </h3>
          {step < 2 ? (
            <p>Awaiting inventory • {mission.sample.host}</p>
          ) : (
            findings.map(([port, service, name, code, detail]) => (
              <div key={port}>
                <span>
                  {port} / {service}
                </span>
                <strong>{name}</strong>
                <b className={code === 'PASS' ? 'aqua' : 'amber'}>{code}</b>
                <small>{detail}</small>
              </div>
            ))
          )}
          <button
            className="chip"
            disabled={!!job || step < 2 || 'audited' in actions}
            onClick={() => runOp('audit-access')}
          >
            {'audited' in actions ? 'Audit • Retention exception' : 'Audit access policy'}
          </button>
        </div>
        <div className="trapPanel">
          <h3>
            <RadioTower /> Honeypot
          </h3>
          {!zone ? (
            <>
              <select value={area} onChange={(e) => choose(e.target.value)} aria-label="Decoy subnet">
                {zones.map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
              <button
                className="chip"
                disabled={lab && !allowed}
                onClick={() => {
                  try {
                    deploy(area)
                  } catch (e) {
                    notify((e as Error).message, true)
                  }
                }}
              >
                Deploy honeypot
              </button>
            </>
          ) : (
            <>
              <p className="aqua">● Active / {zone}</p>
              <p>Origin • {origin}</p>
              <button
                className="chip"
                onClick={() => {
                  useOSStore.setState({ selectedNode: 'DECOY-08' })
                  focus('netmap')
                }}
              >
                Inspect in NetMap
              </button>
            </>
          )}
          <h3>Discovered hosts</h3>
          {net.hosts
            .filter((h) => step >= 2 || h.id === mission.sample.host)
            .map((h) => (
              <div key={h.id}>
                {h.id}
                <span>{h.ip}</span>
              </div>
            ))}
        </div>
      </div>
      {report && <pre className="opsReport">{report}</pre>}
    </div>
  )
}
