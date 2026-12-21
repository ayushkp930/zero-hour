import { deploy, runOp, instructions } from './CounterOps'
import { record, useShift } from '../stores/useShift'
import { home, path, c2 } from './VirtualFS'
import { connections, useNetworkStore } from '../stores/useNetworkStore'
import { risk } from './incidents'
export const guide = [
  ...instructions,
  ['help', 'List commands'],
  ['runbook', 'Toggle this guide'],
  ['clear', 'Clear output'],
  ['ssh ws-hr-04', 'Connect by host or IP'],
  ['exit', 'Return to SOC-07'],
  ['ls /opt', 'List evidence'],
  ['cd /opt', 'Change folder'],
  ['cat /etc/hostname', 'Read a file'],
  ['ssh fw-edge-01', 'Review perimeter'],
  ['grep Failed /var/log/auth.log', 'Search on fw-edge-01'],
  ['ssh db-icu-core', 'Check vital signs service'],
  ['ssh srv-backup-01', 'Check approved backup'],
  ['cat /var/log/syslog', 'Check service events'],
  ['ps aux', 'List processes'],
  ['netstat -tunap', 'Check connections'],
  ['sha256sum /tmp/svchost_upd.bin', 'Hash ws-hr-04 evidence'],
  ['whois ' + c2, 'Check simulated ownership'],
  ['kill -9 4128', 'Stop suspicious process'],
  ['iptables -A INPUT -s 185.220.101.47 -j DROP', 'Block inbound traffic on this host'],
  ['kill -9 6632', 'Stop confirmed secondary payload'],
  ['isolate ws-hr-04', 'Disconnect a host'],
]
function bad(message: string): never {
  throw Error(message)
}
function ip(s: string) {
  return s.split('.').length === 4 && s.split('.').every((n) => /^(0|[1-9]\d{0,2})$/.test(n) && +n < 256)
}
export class TerminalParser {
  host = 'SOC-07'
  cwd = home
  get local() {
    return useNetworkStore.getState().hosts.find((h) => h.id === this.host)!
  }
  complete(line: string) {
    const { hosts, processes } = useNetworkStore.getState()
    const args = line.split(/\s+/),
      last = args.pop() ?? ''
    const dir = last.slice(0, last.lastIndexOf('/') + 1)
    let options = guide.map(([ex]) => ex.split(' ')[0])
    if (args.length) {
      if (['ssh', 'isolate'].includes(args[0])) options = hosts.flatMap((h) => [h.id, h.ip])
      else if (args[0] === 'kill' && args.length > 1)
        options = processes.filter((p) => p.host === this.host).map((p) => String(p.pid))
      else if (['cat', 'cd', 'ls', 'grep', 'sha256sum'].includes(args[0]))
        options = this.local.fs.list(path(this.cwd, dir)).map((f) => dir + f)
      else
        options = guide
          .map(([ex]) => ex.split(' '))
          .filter((a) => a[0] === args[0] && a.length > args.length)
          .map((a) => a[args.length])
    }
    const matches = options.filter((x) => x.toLowerCase().startsWith(last.toLowerCase()))
    const match = matches[0]
    return {
      matches,
      line:
        matches.length === 1
          ? line.slice(0, line.length - last.length) + match + (match.endsWith('/') ? '' : ' ')
          : line,
    }
  }
  async execute(line: string): Promise<string> {
    const [cmd, ...args] = (line.trim().match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((x) =>
      x.replace(/^["']|["']$/g, ''),
    )
    const [a, b] = args
    const { hosts, processes, rules, update } = useNetworkStore.getState()
    const target = hosts.find((h) => h.id.toUpperCase() === a?.toUpperCase() || h.ip === a)
    const { fs } = this.local
    const resolve = (f: string) => path(this.cwd, f === '~' ? home : f)
    const procs = processes.filter((p) => p.host === this.host)
    const usage = guide.find(([ex]) => ex.split(' ')[0] === cmd)
    if (!usage) bad('Command not found. Type help.')
    const valid = (n: number) => {
      if (args.length !== n) bad('Usage: ' + usage[0])
    }
    if (['clear', 'runbook', 'exit', 'help'].includes(cmd)) valid(0)
    switch (cmd) {
      case 'survey':
      case 'audit-access':
      case 'recover-key':
      case 'counter-op':
        valid(0)
        return runOp(cmd)
      case 'deploy-honeypot':
        valid(1)
        return deploy(a)
      case 'help':
        return (
          guide.map(([ex, hint]) => ex + '  •  ' + hint).join('\n') +
          '\nHosts: ' +
          hosts.map((h) => h.id + ' ' + h.ip).join(', ')
        )
      case 'clear':
      case 'runbook':
        return ''
      case 'ssh':
        valid(1)
        if (!target || (target.isolated && target.id !== useShift.getState().mission.sample.host))
          bad('Host unavailable')
        if (
          rules.some((r) => r.action === 'deny' && r.destination === target.id && r.source === this.local.ip)
        )
          bad('Connection blocked by INPUT policy')
        this.host = target.id
        this.cwd = home
        return (target.isolated ? 'EDR response console • ' : 'Connected to ') + this.host + ' • ' + target.ip
      case 'exit':
        this.host = 'SOC-07'
        this.cwd = home
        return 'Local console restored'
      case 'ls':
      case 'cd': {
        if (args.length > 1) bad('Expected one directory')
        const dir = resolve(a ?? (cmd === 'cd' ? home : '.'))
        const children = fs.list(dir)
        if (!children.length) bad('Directory not found: ' + dir)
        if (cmd === 'ls') return children.join('   ')
        this.cwd = dir
        return dir
      }
      case 'cat': {
        valid(1)
        const file = resolve(a)
        const content = fs.read(file)
        const action = 'read:' + this.host + ':' + file
        if (useShift.getState().mission.required.includes(action)) record(action)
        return content
      }
      case 'grep':
        valid(2)
        return (
          fs
            .read(resolve(b))
            .split('\n')
            .filter((l) => l.includes(a))
            .join('\n') || 'No matching lines'
        )
      case 'ps':
        if (args.join(' ') !== 'aux') bad('Usage: ps aux')
        return (
          'USER   PID   %CPU %MEM STAT COMMAND\n' +
          procs
            .map(
              (p) => 'svc    ' + String(p.pid).padEnd(6) + p.cpu.toFixed(1).padEnd(5) + '0.6  S    ' + p.name,
            )
            .join('\n')
        )
      case 'netstat':
        if (a !== '-tunap' || args.length !== 1) bad('Usage: netstat -tunap')
        return (
          'Proto  Local address      Foreign address      State        PID/Program\n' +
          (this.local.isolated
            ? 'Host isolated'
            : connections(useNetworkStore.getState(), this.local)
                .map(
                  (p) =>
                    'tcp    ' +
                    (this.local.ip + ':' + (p.pid === 812 ? 22 : 49000 + p.pid)).padEnd(19) +
                    p.peer.padEnd(21) +
                    'ESTABLISHED  ' +
                    p.pid +
                    '/' +
                    p.name,
                )
                .join('\n'))
        )
      case 'kill': {
        valid(2)
        const proc = procs.find((p) => String(p.pid) === b)
        if (a !== '-9' || !proc) bad('Expected kill -9 and a running local PID')
        update({ processes: processes.filter((p) => p !== proc) })
        risk(proc.malicious ? -12 : 12)
        return 'Terminated ' + proc.name + ' (' + b + ')'
      }
      case 'sha256sum': {
        valid(1)
        const data = new TextEncoder().encode(fs.read(resolve(a)))
        const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
        const digest = Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('')
        record('hash:' + digest)
        return digest + '  ' + a
      }
      case 'whois':
        valid(1)
        if (!ip(a)) bad('Invalid IPv4 address')
        return (
          'Address: ' +
          a +
          '\nOwner: ' +
          (target
            ? 'Aegis facility • ' + target.id
            : a === c2
              ? 'Local watchlist • KronosLock.v3 relay'
              : a === '198.51.100.27'
                ? 'Untrusted scanner • abuse reported'
                : 'Unknown • no local intelligence')
        )
      case 'iptables': {
        const source = args[3]
        if (!/^-A INPUT -s \S+ -j DROP$/.test(args.join(' ')) || !ip(source)) bad('Usage: ' + usage[0])
        if (rules.some((r) => r.action === 'deny' && r.destination === this.host && r.source === source))
          bad('Rule already present')
        update({
          rules: [
            ...rules.filter((r) => r.source !== source || r.action !== 'allow'),
            { destination: this.host, source, action: 'deny' },
          ],
        })
        return this.host + ' INPUT • DROP from ' + source
      }
      case 'isolate':
        valid(1)
        if (!target || target.id === 'SOC-07' || target.isolated) bad('Invalid, protected or isolated host')
        useNetworkStore.getState().isolate(target)
        risk(target.id === useNetworkStore.getState().sample.host ? -10 : 10)
        if (target.id === this.host) {
          this.host = 'SOC-07'
          this.cwd = home
        }
        return target.id + ' isolated • sessions closed'
      default:
        return bad('Unsupported command')
    }
  }
}
