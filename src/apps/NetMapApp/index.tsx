import { SquareTerminal, Unplug, Network } from 'lucide-react'
import { NetworkTopology3D, selectNode } from '../../graphics/NetworkTopology3D'

import { colors, status, connections, useNetworkStore } from '../../stores/useNetworkStore'
import { useOSStore } from '../../stores/useOSStore'
import { risk } from '../../engine/incidents'
import { useCounter } from '../../engine/CounterOps'
import { sound } from '../../audio/SoundEngine'
export function NetMapApp() {
  const { selectedNode, focus, notify } = useOSStore()
  const origin = useCounter((s) => s.origin)
  const net = useNetworkStore()
  const host = net.hosts.find((h) => h.id === selectedNode)!
  const state = status(net, host),
    sessions = connections(net, host)
  const members = net.hosts.filter((h) => h.subnet === host.subnet)
  const disconnected = members.every((h) => h.isolated)
  function isolate() {
    net.isolate(host, true)
    risk(state === 'Infected' ? -10 : 10)
    notify(host.subnet + ' subnet isolated • ' + members.map((h) => h.id).join(', '))
    sound.playDoorLock()
  }
  return (
    <div className="netmapApp">
      <div className="maphead">
        <Network /> Facility topology
        <div>
          {Object.entries(colors).map(([state, color]) => (
            <span key={state} style={{ color }}>
              ● {state}
            </span>
          ))}
        </div>
      </div>
      <NetworkTopology3D />
      <div className="telemetry scroll">
        <h3>Node telemetry</h3>
        <select aria-label="Select node" value={host.id} onChange={(e) => selectNode(e.target.value)}>
          {net.map.map((id) => (
            <option key={id} value={id}>
              {net.hosts.find((h) => h.id === id)?.name}
            </option>
          ))}
        </select>
        <b style={{ color: colors[state] }}>● {state}</b>
        <dl>
          <dt>Host</dt>
          <dd>{host.id}</dd>
          <dt>IPv4</dt>
          <dd>{host.ip}</dd>
          <dt>Subnet</dt>
          <dd>{host.subnet}</dd>
          {host.id === 'DECOY-08' && (
            <>
              <dt>Decoy hit</dt>
              <dd>{origin}</dd>
            </>
          )}
        </dl>
        <h3>Active connections / {sessions.length}</h3>
        {sessions.map((p) => (
          <p key={p.pid}>
            <span>{p.name}</span> {p.peer}
          </p>
        ))}
        {!sessions.length && <p>No live sessions</p>}
        <button
          className="light"
          disabled={host.id === 'DECOY-08' || (host.isolated && host.id !== net.sample.host)}
          onClick={() => {
            useOSStore.setState({ sshTarget: host.id })
            focus('terminal')
          }}
        >
          <SquareTerminal /> {host.isolated ? 'Open response console' : 'Open SSH in terminal'}
        </button>
        <button className="choice bad" disabled={disconnected || host.id === 'DECOY-08'} onClick={isolate}>
          <Unplug /> {disconnected ? 'Subnet isolated' : 'Isolate subnet'}
        </button>
        <small>Scope • {members.map((h) => h.id).join(' / ')}</small>
      </div>
    </div>
  )
}
