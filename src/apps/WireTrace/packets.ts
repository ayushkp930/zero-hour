export const protocols = ['TCP', 'DNS', 'TLS', 'HTTP', 'C2-BEACON'] as const
export type Packet = {
  id: number
  time: number
  src: string
  dst: string
  port: number
  protocol: (typeof protocols)[number]
  text: string
  info: string
  ticket: string
}
export function packet(id: number, time: number, target: string, surveyed: boolean, origin: string): Packet {
  const index = id % 10
  const protocol = protocols[index % 5]
  const exchange = surveyed && index === 9
  const ticket = exchange ? 'IR-07 / LILAC' : ''
  const [port, info, text] = (
    {
      TCP: [6514, 'Event relay • ACK', 'sequence ' + id + ' received'],
      HTTP: [80, 'GET /status', 'GET /status HTTP/1.1\r\nHost: mirror.invalid\r\nX-Training: ORION'],
      DNS: [53, 'A • mirror.invalid', 'QUERY A mirror.invalid | local simulation'],
      TLS: [443, 'Application data', 'TLS record / encrypted / ' + id],
      'C2-BEACON': exchange
        ? [9443, 'Escrow exchange', 'ESCROW | CASE=' + ticket + ' | REQUEST=RELEASE | COPY=TEST']
        : [443, 'Periodic heartbeat', 'PING | channel=echo | interval=30'],
    } satisfies Record<typeof protocol, [number, string, string]>
  )[protocol]
  return {
    id,
    time,
    protocol,
    info,
    text,
    ticket,
    port,
    src: origin && index === 4 ? origin : target,
    dst: origin && index === 4 ? '192.0.2.240' : protocol === 'DNS' ? '192.0.2.12' : '203.0.113.82',
  }
}
export function matches(p: Packet, query: string) {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((part) => {
      const [k, v] = part.split(/[:=]/)
      if (v === undefined)
        return [p.src, p.dst, p.protocol, p.info, String(p.port)].join(' ').toLowerCase().includes(k)
      if (k === 'ip') return p.src === v || p.dst === v
      if (k === 'port') return String(p.port) === v
      return k === 'protocol' && p.protocol.toLowerCase() === v
    })
}
export function dump(text: string) {
  const bytes = Array.from(new TextEncoder().encode(text)),
    lines = []
  for (let i = 0; i < bytes.length; i += 12) {
    const block = bytes.slice(i, i + 12)
    lines.push({
      offset: i.toString(16).padStart(4, '0'),
      hex: block.map((b) => b.toString(16).padStart(2, '0')).join(' '),
      ascii: block.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join(''),
    })
  }
  return lines
}
