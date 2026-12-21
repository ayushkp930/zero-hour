import { create } from 'zustand'
import { VirtualFS } from '../engine/VirtualFS'
import { night, type Mission, type Process } from '../missions/types'
function seed(config: Mission = night) {
  const hosts = config.hosts.map((h) => {
    const fs = new VirtualFS(h.id)
    Object.assign(fs.files, h.files)
    return { ...h, isolated: false, fs }
  })
  const processes: Process[] = [
    ...hosts.map((h) => ({
      host: h.id,
      pid: 704,
      name: 'agent',
      peer: hosts[0].ip + ':6514',
      cpu: 0.2,
      malicious: false,
    })),
    ...config.processes,
  ]
  return {
    hosts,
    processes,
    map: config.map,
    sample: config.sample,
    rules: [] as { source: string; destination: string; action: 'deny' | 'allow' }[],
    cctv: { server: 'live', locked: false, motion: false },
  }
}
export type Network = ReturnType<typeof seed>
export type Host = Network['hosts'][number]
export const useNetworkStore = create<
  Network & {
    update: (patch: Partial<Network>) => void
    reset: (config?: Mission) => void
    isolate: (host: Host, subnet?: boolean) => void
  }
>((set) => ({
  ...seed(),
  update: (patch) => set(patch),
  reset: (config) => set(seed(config)),
  isolate: (host, subnet = false) =>
    set((s) => {
      const hosts = s.hosts.map((h) =>
        (subnet ? h.subnet === host.subnet : h.id === host.id) && h.id !== 'SOC-07'
          ? { ...h, isolated: true }
          : h,
      )
      const offline = hosts.some((h) => h.id === s.map[4] && h.isolated)
      return { hosts, cctv: offline ? { ...s.cctv, server: 'offline', motion: false } : s.cctv }
    }),
}))
export function connections(s: Network, h: Host) {
  return h.isolated
    ? []
    : s.processes.filter((p) => {
        const ip = p.peer.split(':')[0]
        return (
          p.host === h.id &&
          !s.hosts.some((other) => other.ip === ip && other.isolated) &&
          !s.rules.some(
            (r) =>
              (r.destination === h.id || (r.destination === s.map[1] && ip === s.sample.ip)) &&
              r.source === ip &&
              r.action === 'deny',
          )
        )
      })
}
export const colors = { Healthy: '#00f0ff', Suspicious: '#ffb020', Infected: '#ff2a4b', Isolated: '#798694' }
export function status(s: Network, h: Host): keyof typeof colors {
  if (h.isolated) return 'Isolated'
  if (s.processes.some((p) => p.host === h.id && p.malicious)) return 'Infected'
  if (
    !s.processes.some((p) => p.host === h.id && p.pid === 704) ||
    (h.subnet === 'Perimeter' && !s.rules.some((r) => r.action === 'deny' && r.source === s.sample.ip)) ||
    (h.id === s.map[4] && s.cctv.motion)
  )
    return 'Suspicious'
  return 'Healthy'
}
