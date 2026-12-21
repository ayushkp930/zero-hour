import { useState, useMemo } from 'react'
import { Pause, Play, Filter, Pin, ArrowUpRight } from 'lucide-react'
import { useShift } from '../../stores/useShift'
import { useNetworkStore } from '../../stores/useNetworkStore'
import { useCounter, pin } from '../../engine/CounterOps'
import { useOSStore } from '../../stores/useOSStore'
import { clock } from '../../engine/incidents'
import { packet, dump, matches, type Packet } from './packets'
export function WireTrace() {
  const { actions, elapsed } = useShift()
  const target = useNetworkStore((s) => s.hosts.find((h) => h.id === s.sample.host)!.ip)
  const { origin, evidence } = useCounter()
  const [query, type] = useState(''),
    [selected, select] = useState<Packet>(),
    [paused, pause] = useState<Packet[]>()
  const { focus } = useOSStore()
  const live = useMemo(
    () =>
      Array.from({ length: Math.min(140, 30 + elapsed * 2) }, (_, i) => {
        const id = 30 + elapsed * 2 - i
        return packet(
          id,
          Math.max(0, Math.floor((id - 30) / 2)),
          target,
          'survey' in actions && id >= actions.survey * 2 + 19,
          origin && id >= actions.decoy * 2 + 29 ? origin : '',
        )
      }),
    [elapsed, target, actions, origin],
  )
  const rows = (paused ?? live).filter((p) => matches(p, query))
  const chosen = selected ?? rows[0]
  return (
    <div className="wireApp">
      <div className="captureTools">
        <button className="chip" onClick={() => pause(paused ? undefined : live)}>
          {paused ? (
            <>
              <Play /> Resume
            </>
          ) : (
            <>
              <Pause /> Live
            </>
          )}
        </button>
        <label>
          <Filter />
          <input
            aria-label="Packet filter"
            placeholder="protocol:TLS   ip:192.0.2.17   port:443"
            value={query}
            onChange={(e) => {
              type(e.target.value)
              select(undefined)
            }}
          />
        </label>
        <button
          className="chip"
          onClick={() => {
            type(query ? '' : 'protocol:C2-BEACON')
            select(undefined)
          }}
        >
          {query ? 'Clear' : 'C2 only'}
        </button>
        <span>{rows.length} frames</span>
      </div>
      <div className="packet headings">
        <span>No.</span>
        <span>Time</span>
        <span>Protocol</span>
        <span>Source</span>
        <span>Destination</span>
        <span>Port</span>
        <span>Info</span>
      </div>
      <div className="scroll packetList">
        {rows.map((p) => (
          <button
            className={'packet ' + p.protocol + (chosen?.id === p.id ? ' inspected' : '')}
            key={p.id}
            onClick={() => select(p)}
          >
            <span>{p.id}</span>
            <span>{clock(p.time)}</span>
            <b>{p.protocol}</b>
            <span>{p.src}</span>
            <span>{p.dst}</span>
            <span>{p.port}</span>
            <span>{p.info}</span>
          </button>
        ))}
        {!rows.length && <p className="details">No matching frames. Clear the filter or resume capture.</p>}
      </div>
      {chosen && (
        <div className="packetDetail scroll">
          <div>
            <h3>Frame {chosen.id} · Hex / ASCII</h3>
            {chosen.ticket ? (
              <button className="chip" onClick={() => pin(chosen.id, chosen.ticket)}>
                <Pin />
                {evidence === chosen.id ? 'Pinned' : 'Pin escrow receipt'}
              </button>
            ) : (
              <small>Inspect a C2 escrow exchange</small>
            )}
            <button className="chip" onClick={() => focus('strike')}>
              StrikeSuite <ArrowUpRight />
            </button>
          </div>
          {dump(chosen.text).map((row) => (
            <div className="hex" key={row.offset}>
              <span>{row.offset}</span>
              <code>{row.hex}</code>
              <b>{row.ascii}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
