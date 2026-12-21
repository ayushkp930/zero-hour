import { useGameStore } from '../stores/useGameStore'
import { useState, useRef } from 'react'
import { Copy, X, ArrowRight, Pause, Play, ScanSearch, Check } from 'lucide-react'
import { type Incident, useMissionStore } from '../stores/useMissionStore'
import { clock, feedback } from '../engine/incidents'
import { useOSStore } from '../stores/useOSStore'
import { sound } from '../audio/SoundEngine'
function Inspector({ event: e, close }: { event: Incident; close: () => void }) {
  const { decide, decisions } = useMissionStore()
  const status = decisions[e.id],
    final = status && status !== 'Investigating'
  const { notify, focus } = useOSStore()
  return (
    <div className="drawer scroll">
      <div className="toolbar">
        <h3>Event inspector</h3>
        <button aria-label="Close inspector" onClick={close}>
          <X />
        </button>
      </div>
      <div className="details">
        <span className={e.severity}>{e.severity}</span> / {e.source} / {clock(e.time)}
        <p>{e.message}</p>
        <h3>Source IP → Destination IP</h3>
        {e.src} → {e.dst}
        <h3>Process tree • {e.host}</h3>
        {e.parent} → {e.child}
        <h3>Command line</h3>
        <code>{e.command}</code>
        <h3>SHA-256</h3>
        <button
          className="digest"
          title="Copy SHA-256"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(e.hash)
              notify('SHA-256 copied')
            } catch {
              notify('Clipboard denied • select the hash manually', true)
            }
          }}
        >
          {e.hash}
          <Copy />
        </button>
        <button
          className="light"
          onClick={() => {
            useOSStore.setState((s) => ({ sample: e.hash, sampleVersion: s.sampleVersion + 1 }))
            focus('sandbox')
          }}
        >
          <ScanSearch /> Open in HashScan <ArrowRight />
        </button>
        {status && (
          <p className="aqua">
            <Check /> {status}
          </p>
        )}
        {e.severity !== 'INFO' &&
          !final &&
          (['Investigating', 'Confirmed threat', 'False positive'] as const).map((d) => (
            <button
              key={d}
              disabled={status === d}
              className="choice"
              onClick={() => {
                decide(e, d)
                if (d === 'Investigating') {
                  notify(e.host + ' • Investigation opened')
                  sound.playWindowOpen()
                } else {
                  const good = e.hostile === (d === 'Confirmed threat')
                  feedback(good, good ? 'Correct classification • +10' : 'Misclassified event • −15')
                }
              }}
            >
              {d === 'Investigating' ? 'Investigate' : d}
            </button>
          ))}
      </div>
    </div>
  )
}
const filters = ['ALL', 'INFO', 'WARN', 'CRITICAL']
export function SiemSentinel() {
  const { events, decisions } = useMissionStore()
  const [filter, choose] = useState('ALL'),
    [selected, select] = useState<Incident>()
  const [snapshot, freeze] = useState<Incident[]>()
  const feed = useRef<HTMLDivElement>(null)
  const data = snapshot ?? events
  const rows = data.filter((e) => filter === 'ALL' || e.severity === filter)
  const bucket = useGameStore((s) => (s.mode.startsWith('Night') ? 180 : 6))
  const bins = Array.from({ length: 60 }, (): Incident[] => [])
  for (const e of data) bins[59 - Math.floor((data[0].time - e.time) / bucket)]?.push(e)
  return (
    <div className="siem">
      <div className="chart">
        <div>
          <h3>Event activity</h3>
          <b>{data.filter((e) => e.time > data[0].time - bucket * 10).length}</b> /{' '}
          {bucket === 6 ? 'MIN' : '30 MIN'}
        </div>
        <div className="bars" aria-label="Recent event history">
          {bins.map((bin, i) => (
            <div key={i} title={bin.length + ' events'}>
              {bin.map((e) => (
                <i key={e.id} className={e.severity} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="filters">
        {filters.map((f) => (
          <button
            key={f}
            className={(filter === f ? 'selected ' : '') + f}
            onClick={() => {
              choose(f)
              feed.current?.scrollTo(0, 0)
            }}
          >
            {f} <span>{f === 'ALL' ? data.length : data.filter((e) => e.severity === f).length}</span>
          </button>
        ))}
        <button
          className="live"
          onClick={() => {
            freeze(snapshot ? undefined : events)
            feed.current?.scrollTo(0, 0)
          }}
        >
          {snapshot ? (
            <>
              <Play /> Resume
            </>
          ) : (
            <>
              <Pause /> Live
            </>
          )}
        </button>
      </div>
      <div className="event labels">
        <span>Time</span>
        <span>Severity</span>
        <span>Source</span>
        <span>Host</span>
        <span>Event</span>
      </div>
      <div className="scroll" ref={feed}>
        {rows.map((e) => (
          <button
            className={'event ' + (selected?.id === e.id ? 'picked' : '')}
            key={e.id}
            onClick={() => {
              select(e)
              sound.playWindowOpen()
            }}
          >
            <time>{clock(e.time)}</time>
            <span className={e.severity}>
              <i />
              {e.severity}
            </span>
            <span>{e.source}</span>
            <span>{e.host}</span>
            <span title={e.message}>
              {decisions[e.id] && <b className="aqua">[{decisions[e.id]}] </b>}
              {e.message}
            </span>
          </button>
        ))}
        {!rows.length && <p className="details">No matching events</p>}
      </div>
      {selected && <Inspector event={selected} close={() => select(undefined)} />}
    </div>
  )
}
