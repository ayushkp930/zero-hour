import { VirtualFS } from './VirtualFS'
import { create } from 'zustand'
import { sound } from '../audio/SoundEngine'
import { useGameStore } from '../stores/useGameStore'
import { useNetworkStore } from '../stores/useNetworkStore'
import { useOSStore } from '../stores/useOSStore'
import { useShift, record, complete } from '../stores/useShift'
import { risk } from './incidents'

export type Operation = 'survey' | 'audit-access' | 'recover-key' | 'counter-op'
export const findings = [
  ['443', 'HTTPS', 'Archive viewer', 'SIM-041', 'Export exceeds retention limit'],
  ['9443', 'TLS', 'Escrow mirror', 'SIM-076', 'Case ticket visible in trace'],
  ['6514', 'TLS', 'Event relay', 'PASS', 'Redaction enabled'],
]
export const instructions = [
  ['survey', 'Review signed service snapshot'],
  ['audit-access', 'Check simulated access policy'],
  ['deploy-honeypot Office', 'Deploy an offline decoy'],
  ['recover-key', 'Retrieve pinned escrow ticket'],
  ['counter-op', 'Revoke test export'],
]
const empty = {
  job: null as Operation | null,
  progress: 0,
  zone: '',
  origin: '',
  report: '',
  ticket: '',
  evidence: 0,
}
export const useCounter = create(() => empty)
let timer: number | undefined
export function resetOps() {
  window.clearInterval(timer)
  useCounter.setState(empty)
}
export function authorized() {
  const { mission, actions } = useShift.getState()
  const mode = useGameStore.getState().mode
  if (mode === 'Night 2') return false
  return mode === 'Pen-Test' ? 'scope' in actions : mode === 'Endless' || complete(actions, mission.required)
}
export function deploy(zone: string) {
  const net = useNetworkStore.getState()
  if (useCounter.getState().zone) throw Error('One active decoy allowed.')
  if (useGameStore.getState().mode === 'Pen-Test' && !authorized()) throw Error('Accept scope first.')
  const host = net.hosts.find((h) => h.subnet.toLowerCase() === zone.toLowerCase() && h.id !== 'SOC-07')
  if (!host) throw Error('Choose a zone from NetMap.')
  const trap = {
    ...host,
    id: 'DECOY-08',
    name: 'Honeypot',
    ip: '192.0.2.240',
    isolated: false,
    fs: new VirtualFS('DECOY-08'),
  }
  net.update({ hosts: [...net.hosts, trap], map: [...net.map, trap.id] })
  useCounter.setState({ zone: host.subnet, origin: '198.51.100.74' })
  record('decoy')
  risk(-12)
  sound.playTrap()
  const msg = 'Decoy hit • Simulated origin 198.51.100.74'
  useOSStore.getState().notify(msg)
  return msg
}
export function pin(id: number, ticket: string) {
  if (!('survey' in useShift.getState().actions)) throw Error('Review the service inventory first.')
  useCounter.setState({ ticket, evidence: id })
  record('evidence')
  sound.playCommandSuccess()
  useOSStore.getState().notify('Escrow receipt pinned • Return to StrikeSuite')
}
const outcomes = {
  survey: 'Inventory loaded • SIM-041, SIM-076. Inspect C2-BEACON in WireTrace.',
  'audit-access': 'Access review • archive retention exception. No passwords collected.',
  'recover-key': 'Escrow released • Recovery key AEGIS-K7 available in the simulator.',
  'counter-op': 'Export revoked • Simulated replica removed. Original evidence preserved.',
}
export function runOp(job: Operation) {
  const { actions } = useShift.getState()
  if (useCounter.getState().job) throw Error('Operation in progress.')
  if (!authorized()) throw Error('Accept the lab scope or complete containment first.')
  if (job !== 'survey' && !('survey' in actions)) throw Error('Review the inventory first.')
  if (job === 'recover-key' && !('evidence' in actions))
    throw Error('Pin the escrow exchange in WireTrace first.')
  if (job === 'counter-op' && !('recovered' in actions)) throw Error('Retrieve the escrow key first.')
  const key = {
    survey: 'survey',
    'audit-access': 'audited',
    'recover-key': 'recovered',
    'counter-op': 'contained',
  }[job]
  if (key in actions) return outcomes[job]
  useCounter.setState({ job, progress: 0 })
  if (job === 'recover-key') sound.playCompute()
  else sound.playSweep()
  const start = performance.now(),
    ms = job === 'recover-key' ? 3200 : 1800
  timer = window.setInterval(() => {
    const progress = Math.min(100, Math.floor((100 * (performance.now() - start)) / ms))
    useCounter.setState({ progress })
    if (progress === 100) {
      window.clearInterval(timer)
      useCounter.setState({ job: null })
      record(key)
      sound.playCounterSuccess()
      useOSStore.getState().notify(outcomes[job])
    }
  }, 80)
  return 'Started • ' + job
}
export function finishReport() {
  const { actions, elapsed } = useShift.getState()
  if (useGameStore.getState().mode !== 'Pen-Test' || !('contained' in actions)) return
  const { ticket, evidence, zone } = useCounter.getState()
  const report = [
    'AEGIS / VULNERABILITY REPORT  •  RANGE 07',
    'Authorized simulation    corp-fin-staging',
    'Review duration    ' + elapsed + 's',
    '',
    'SIM-041   HIGH   Export past retention deadline',
    'Evidence    Retained test replica in the staging archive.',
    'Action    Revoke the replica and enforce expiry on export.',
    '',
    'SIM-076   MEDIUM   Escrow ticket exposed in application trace',
    'Evidence    Packet #' + evidence + ' / ' + ticket,
    'Action    Redact ticket references before forwarding logs.',
    '',
    'Validation    Test key retrieved. Export revoked in the range.',
    'Decoy    ' + (zone || 'Not deployed'),
    'Retest    Verify expiry and redaction on the next staging build.',
  ].join('\n')
  useCounter.setState({ report })
  record('report')
  sound.playCounterSuccess()
}
export function downloadReport() {
  const blob = new Blob([useCounter.getState().report], { type: 'text/plain;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'AEGIS-staging-report.txt'
  link.click()
  URL.revokeObjectURL(link.href)
}
