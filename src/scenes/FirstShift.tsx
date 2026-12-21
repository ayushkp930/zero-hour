import { useEffect, useState } from 'react'
import { Copy, Network, Terminal, ChevronRight, X, GraduationCap } from 'lucide-react'
import { hashes } from '../engine/VirtualFS'
import { sound } from '../audio/SoundEngine'
const steps = [
  [
    'Identify the file',
    'Alt+1 opens SIEM. Select an alert and click its SHA-256 fingerprint. Paste it into HashScan with Ctrl+V, then look it up.',
  ],
  [
    'Check live connections',
    'Alt+2 opens SEC-Term. Connect to the affected host first. Choose netstat from the runbook and press Enter to match a remote address to its process.',
  ],
  [
    'Block a verified source',
    'Verify the address in HashScan first. On the affected host or firewall, pick the iptables rule in the runbook and press Enter. Never block an ICU service.',
  ],
  [
    'Contain the workstation',
    'Alt+5 opens NetMap. Select the affected node, check the subnet members, then choose Isolate subnet. Protect ICU monitoring and backups.',
  ],
]
export function FirstShift({ finish }: { finish: () => void }) {
  const [selected, go] = useState<number>(),
    [left, time] = useState(30),
    [result, set] = useState('')
  useEffect(() => {
    const start = performance.now()
    const tick = setInterval(
      () => time(Math.max(0, 30 - Math.floor((performance.now() - start) / 1000))),
      200,
    )
    return () => clearInterval(tick)
  }, [])
  useEffect(() => {
    if (!left) {
      finish()
      return
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [left, finish])
  function select(i: number) {
    go(i)
    set('')
    sound.playKeyClick()
  }
  const step = selected ?? Math.min(3, Math.floor((30 - left) / 7.5))
  const command = step === 1 ? 'netstat -tunap' : 'iptables -A INPUT -s 192.0.2.42 -j DROP'
  return (
    <div className="veil lesson">
      <section className="panel" role="dialog" aria-modal="true" aria-label="First Shift Guided Hints">
        <h2>
          <GraduationCap /> First shift <span>{left}s</span>
          <button aria-label="Skip guide" onClick={finish}>
            <X />
          </button>
        </h2>
        <progress max={30} value={left} />
        <nav>
          {['Hash', 'Trace', 'Block', 'Isolate'].map((s, i) => (
            <button key={s} aria-pressed={step === i} onClick={() => select(i)}>
              0{i + 1} {s}
            </button>
          ))}
        </nav>
        <h3>{steps[step][0]}</h3>
        <p>{steps[step][1]}</p>
        <div className="drill">
          {step === 0 ? (
            <button
              autoFocus
              onClick={async () => {
                go(0)
                try {
                  await navigator.clipboard.writeText(hashes[1])
                  set('Copied. In a live shift, open HashScan with Alt+3.')
                } catch {
                  set('Select the fingerprint and press Ctrl+C.')
                }
              }}
            >
              <Copy />
              {hashes[1]}
            </button>
          ) : step === 3 ? (
            <button onClick={() => set('Office subnet selected • Check scope before isolating.')}>
              <Network /> Select HR workstation
            </button>
          ) : (
            <button
              onClick={() => {
                go(step)
                set(
                  step === 1
                    ? 'ESTABLISHED  192.0.2.42:443  •  846/training-agent'
                    : 'Practice rule added • Inbound traffic from 192.0.2.42 dropped.',
                )
              }}
            >
              <Terminal />
              {command}
            </button>
          )}
          <output>{result || 'Try the example above. Practice leaves the live shift unchanged.'}</output>
        </div>
        <button className="action primary" onClick={() => (step === 3 ? finish() : select(step + 1))}>
          {step === 3 ? 'Begin shift' : 'Next hint'}
          <ChevronRight />
        </button>
        <button className="skipLesson" onClick={finish}>
          Skip to Night 1 &nbsp; · &nbsp; Esc
        </button>
      </section>
    </div>
  )
}
