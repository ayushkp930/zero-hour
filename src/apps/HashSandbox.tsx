import { record, useShift } from '../stores/useShift'
import { useState, useEffect } from 'react'
import { Search, FlaskConical, ShieldAlert } from 'lucide-react'
import { hashes } from '../engine/VirtualFS'
import { useOSStore } from '../stores/useOSStore'
import { sound } from '../audio/SoundEngine'
const steps = (c2: string, path: string) => [
  'Isolated VM initialized • network emulation active',
  'Registry modified • HKCU / Relay / Sync',
  'Dropped payload • sync.cache',
  'Child process observed • ' + path.split('/').pop(),
  'Outbound C2 beacon • ' + c2 + ':443',
  'Completed • malicious behavior detected',
]
const clean = [
  'Isolated VM initialized',
  'Image loaded',
  'Registry unchanged',
  'No payloads dropped',
  'No external beacons',
  'Completed • no detections',
]
export function HashSandbox() {
  const specimen = useShift((s) => s.mission.sample)
  const sample = useOSStore((s) => s.sample)
  const captured = useShift((s) => 'hash:' + specimen.hash in s.actions)
  const [query, type] = useState(sample || (captured ? specimen.hash : '')),
    [result, set] = useState(sample || '')
  const [lab, tab] = useState(false),
    [stage, step] = useState(-1)
  useEffect(
    () =>
      useOSStore.subscribe((s, p) => {
        if (s.sample && s.sampleVersion !== p.sampleVersion) {
          type(s.sample)
          set(s.sample)
          tab(false)
          step(-1)
        }
      }),
    [],
  )
  useEffect(() => {
    if (sample === specimen.hash) record('scan:' + sample)
  }, [sample, specimen.hash])
  const match = result === specimen.hash ? 0 : hashes.indexOf(result),
    bad = match === 0,
    known = match >= 0,
    valid = /^[a-f0-9]{64}$/.test(result)
  useEffect(() => {
    if (stage < 0 || stage >= 5) return
    const id = setTimeout(() => {
      step(stage + 1)
      if (stage === 4 && bad) record('scan:' + result)
      if (stage === 3 && bad) sound.playAlertCritical()
      else sound.playKeyClick()
    }, 1000)
    return () => clearTimeout(id)
  }, [stage, bad])
  return (
    <div className="lab scroll">
      <div className="filters">
        <button className={!lab ? 'selected' : ''} onClick={() => tab(false)}>
          <Search /> Hash lookup
        </button>
        <button className={lab ? 'selected' : ''} onClick={() => tab(true)}>
          <FlaskConical /> Malware sandbox
        </button>
      </div>
      <div className="details">
        {!lab ? (
          <>
            <h3>SHA-256 • Local threat intelligence</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const hash = query.trim().toLowerCase()
                set(hash)
                step(-1)
                if (hash === specimen.hash) record('scan:' + hash)
                if (hashes.includes(hash) || hash === specimen.hash) sound.playCommandSuccess()
                else sound.playAlertLow()
              }}
            >
              <input aria-label="SHA-256" value={query} onChange={(e) => type(e.target.value)} />
              <button className="light">
                <Search /> Scan
              </button>
            </form>
            <div className="report">
              <div className={'ratio ' + (bad ? 'bad' : 'aqua')}>
                <strong>{known ? (bad ? '46' : '0') : '—'}</strong>/ 68
              </div>
              <div>
                <h2 className={bad ? 'bad' : ''}>
                  {!result
                    ? 'Awaiting digest'
                    : !valid
                      ? 'Invalid SHA-256'
                      : !known
                        ? 'Unknown sample'
                        : bad
                          ? 'Malicious'
                          : 'No detections'}
                </h2>
                <p>Family &nbsp; {bad ? specimen.family : '—'}</p>
                <p>C2 IP &nbsp; {bad ? specimen.ip : '—'}</p>
              </div>
            </div>
            <div className="hashtext">{result}</div>
            {known && (
              <button className="choice" onClick={() => tab(true)}>
                Open in sandbox
              </button>
            )}
            <button
              className="choice"
              onClick={() => {
                if (!captured) {
                  useOSStore.getState().focus('terminal')
                  return
                }
                type(specimen.hash)
                set('')
                step(-1)
              }}
            >
              {captured ? 'Load captured digest' : 'Hash the HR sample in SEC-Term first'}
            </button>
          </>
        ) : (
          <>
            <h3>Detonation chamber / offline VM</h3>
            <p className="hashtext">{result}</p>
            <button
              disabled={(stage >= 0 && stage < 5) || !known}
              className="light"
              onClick={() => {
                step(0)
                sound.playWindowOpen()
              }}
            >
              <ShieldAlert />{' '}
              {known
                ? stage >= 0 && stage < 5
                  ? 'Running…'
                  : 'Detonate sample • 5s'
                : 'Select a known sample'}
            </button>
            <div className="timeline">
              <i style={{ width: Math.max(0, stage) * 20 + '%' }} />
            </div>
            {(bad ? steps(specimen.ip, specimen.path) : clean).slice(0, stage + 1).map((line, i) => (
              <p key={line} className={bad && i >= 4 ? 'bad' : ''}>
                T+0{i}s &nbsp; {line}
              </p>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
