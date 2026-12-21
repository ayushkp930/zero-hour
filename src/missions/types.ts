import { z } from 'zod'
import firstNight from './night1_ransomware.json'

const time = z.int().nonnegative()
const key = z.string().min(1)
const hash = z.string().regex(/^[\da-f]{64}$/)
const processSchema = z.strictObject({
  host: key,
  pid: z.int().positive(),
  name: key,
  peer: key,
  cpu: z.number().min(0),
  malicious: z.boolean(),
})
const hostSchema = z.strictObject({
  id: key,
  ip: z.ipv4(),
  name: key,
  subnet: key,
  files: z.record(z.string(), z.string()),
})
const alertSchema = z.strictObject({
  host: key,
  severity: z.enum(['INFO', 'WARN', 'CRITICAL']),
  source: key,
  message: key,
  child: key,
  hostile: z.boolean(),
  src: z.ipv4().optional(),
  dst: z.ipv4().optional(),
  parent: key.optional(),
  command: key.optional(),
  hash: hash.optional(),
})
const eventSchema = z.strictObject({
  id: key,
  at: time,
  when: z.array(key).optional(),
  unless: z.array(key).optional(),
  any: z.array(key).optional(),
  alert: alertSchema.optional(),
  spawn: processSchema.optional(),
  cpu: z.number().optional(),
  allow: z.boolean().optional(),
  trap: key.optional(),
  drop: z.boolean().optional(),
  motion: z.boolean().optional(),
  damage: time.optional(),
  penalty: time.optional(),
  notice: key.optional(),
  clue: key.optional(),
  threat: z.number().optional(),
  ending: z.enum(['RANSOMWARE', 'FIRED', 'VICTORY']).optional(),
})
const goalSchema = z.strictObject({
  key,
  at: time,
  label: key,
  hint: key,
  command: z.string(),
  threat: z.boolean(),
  app: z.enum(['terminal', 'sentinel', 'sandbox', 'comms', 'netmap', 'intel', 'copilot', 'wire', 'strike']),
})
const schema = z.strictObject({
  version: z.literal(1),
  facility: key,
  map: z.array(key).length(7),
  title: key,
  duration: z.int().positive(),
  hosts: z.array(hostSchema).nonempty(),
  processes: z.array(processSchema),
  sample: z.strictObject({ host: key, hash, path: key, family: key, ip: z.ipv4(), body: key }),
  events: z.array(eventSchema),
  required: z.array(key),
  traps: z.array(key),
  goals: z.array(goalSchema),
  acts: z.array(z.strictObject({ at: time, title: key })).nonempty(),
  deadlines: z.array(z.strictObject({ from: time, to: time, label: key, required: z.array(key) })),
  threads: z
    .array(
      z.strictObject({
        id: key,
        at: time,
        name: key,
        text: key,
        options: z.tuple([key, key]),
        correct: z.union([z.literal(0), z.literal(1)]),
        reply: key,
      }),
    )
    .nonempty(),
})
export interface Mission extends z.infer<typeof schema> {}
export interface MissionEvent extends z.infer<typeof eventSchema> {}
export interface Process extends z.infer<typeof processSchema> {}
export type Ending = NonNullable<MissionEvent['ending']>
export function parseMission(source: unknown): Mission {
  const m = schema.parse(source)
  const ids = new Set(m.hosts.map((h) => h.id))
  const refs = [
    ...m.map,
    m.sample.host,
    ...m.processes.map((p) => p.host),
    ...m.events.flatMap((e) => [e.spawn?.host, e.alert?.host]),
  ]
  if (
    ids.size !== m.hosts.length ||
    refs.some((id) => id && !ids.has(id)) ||
    m.hosts[0].id !== 'SOC-07' ||
    new Set(m.map).size !== 7 ||
    !m.map.includes(m.sample.host)
  )
    throw Error('Invalid mission host reference')
  if (new Set(m.events.map((e) => e.id)).size !== m.events.length || m.events.some((e) => e.at > m.duration))
    throw Error('Invalid event schedule')
  if (
    m.acts[0].at !== 0 ||
    m.threads[0].at !== 0 ||
    m.deadlines.some((d) => d.from >= d.to || d.to > m.duration)
  )
    throw Error('Invalid mission clock')
  const keys = new Set(m.goals.map((g) => g.key))
  if (m.required.some((k) => !keys.has(k)) || m.deadlines.some((d) => d.required.some((k) => !keys.has(k))))
    throw Error('Unknown objective key')
  return m
}
export const night = parseMission(firstNight)

// Additional bundled scenarios can be selected by filename without editing the engine.
export function selectedMission() {
  const name = new URLSearchParams(location.search).get('scenario')
  if (!name) return night
  const files = import.meta.glob('./*.json', { eager: true, import: 'default' })
  const data = files['./' + name + '.json']
  if (!data) throw Error('Scenario not found')
  return parseMission(data)
}
