import { night } from '../missions/types'
export const c2 = night.sample.ip
export const hashes = [
  night.sample.hash,
  '1e9fa4ec2d3f706a362d3517007e726f38e9128643864cf6918beb45205987b9',
  'f8542ab1e4be6ea7b9a1368c9288482c978b75f05411edd1d27743fbd4b2e131',
]
export function path(cwd: string, input: string) {
  const parts: string[] = []
  for (const part of (input.startsWith('/') ? input : cwd + '/' + input).split('/')) {
    if (part === '..') parts.pop()
    else if (part && part !== '.') parts.push(part)
  }
  return '/' + parts.join('/')
}
export class VirtualFS {
  files: Record<string, string>
  constructor(host: string) {
    this.files = {
      '/etc/hostname': host,
      '/home/analyst/notes.txt':
        'Check /var/log/auth.log and /opt. Remote process evidence is mounted read-only.',
      '/var/log/auth.log': '00:00:00 ' + host + ' systemd-logind: New session 4 of user analyst',
      '/var/log/syslog': '00:00:00 ' + host + ' systemd[1]: Started endpoint agent.',
      '/opt/agent': 'AEGIS SIMULATION | signed service',
      ...(host === 'AUTH-01' ? { '/opt/sshd': 'AEGIS SIMULATION | auth daemon' } : {}),
    }
  }
  list(dir: string) {
    const prefix = dir === '/' ? dir : dir + '/'
    const children = Object.keys(this.files)
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length).split('/'))
    return [...new Set(children.map((a) => a[0] + (a.length > 1 ? '/' : '')))].sort()
  }
  read(file: string) {
    if (!Object.hasOwn(this.files, file)) throw Error('Not a file: ' + file)
    return this.files[file]
  }
}
export const home = '/home/analyst'
