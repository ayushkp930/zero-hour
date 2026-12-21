import { useMissionStore } from '../stores/useMissionStore'
import { useNetworkStore } from '../stores/useNetworkStore'
import { hashes } from './VirtualFS'
import { sound } from '../audio/SoundEngine'
import { useOSStore } from '../stores/useOSStore'
const logs = [
  'Collector heartbeat received',
  'Audit journal rotated',
  'Session inventory synchronized',
  'Endpoint policy verified',
  'TLS handshake completed',
]
export function ambient(time: number) {
  const hosts = useNetworkStore.getState().hosts.filter((h) => !h.isolated)
  const host = hosts[Math.abs(time) % hosts.length]
  useMissionStore.getState().log({
    id: 'background' + time,
    time,
    message: logs[Math.abs(Math.floor(time / 7)) % logs.length],
    severity: 'INFO',
    source: 'Audit',
    host: host.id,
    src: host.ip,
    dst: hosts[0].ip,
    parent: 'systemd',
    child: 'agent',
    command: '/opt/agent --audit',
    hash: hashes[1],
    hostile: false,
  })
}
export function endless(t: number) {
  const hosts = useNetworkStore.getState().hosts.filter((h) => !h.isolated)
  const pick = <T>(pool: T[]) => pool[Math.floor(Math.random() * pool.length)]
  const h = pick(hosts)
  const hostile = Math.random() < 0.58
  const child = pick(
    hostile ? ['unsigned-loader', 'relay.exe', 'temp-sync'] : ['agent', 'backup-check', 'auditd'],
  )
  const dst = hostile ? '203.0.113.' + (1 + Math.floor(Math.random() * 230)) : hosts[0].ip
  const message = pick(
    hostile
      ? ['Untrusted child process', 'Repeated external beacon', 'Unsigned image in temp folder']
      : ['Scheduled file transfer', 'Signed service restart', 'Encrypted archive • approved schedule'],
  )
  const severity = Math.random() > 0.7 ? 'CRITICAL' : 'WARN'
  useMissionStore.getState().log({
    id: 'round' + t,
    time: t,
    message: message + ' • ' + child,
    severity,
    source: 'EDR',
    host: h.id,
    src: h.ip,
    dst,
    parent: hostile ? 'untrusted.exe' : 'systemd',
    child,
    command: child + (hostile ? ' • unverified' : ' • approved change'),
    hash: hashes[hostile ? 0 : 1],
    hostile,
  })
  if (severity === 'CRITICAL') {
    sound.playAlertCritical()
    useOSStore.getState().notify(h.id + ' • ' + message, true)
  } else sound.playAlertLow()
}
