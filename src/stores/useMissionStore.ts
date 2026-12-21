import { create } from 'zustand'
export type Decision = 'Investigating' | 'Confirmed threat' | 'False positive'
export type Incident = {
  id: string
  time: number
  message: string
  severity: 'INFO' | 'WARN' | 'CRITICAL'
  source: string
  host: string
  src: string
  dst: string
  parent: string
  child: string
  command: string
  hash: string
  hostile: boolean
}
const initial = {
  events: [] as Incident[],
  alerts: [] as Incident[],
  score: 0,
  penalties: 0,
  decisions: {} as Record<string, Decision>,
  replies: {} as Record<string, number>,
  integrity: 100,
  stress: 0,
  corrupted: false,
}
type Mission = typeof initial & {
  log: (event: Incident) => void
  decide: (event: Incident, d: Decision) => void
  respond: (id: string, index: number, correct: boolean) => void
  reset: () => void
}
// Keep the decision history slightly longer than the SIEM event buffer.
function bounded(decisions: Record<string, Decision>) {
  const ids = Object.keys(decisions)
  if (ids.length < 320) return decisions
  return Object.fromEntries(ids.slice(-240).map((id) => [id, decisions[id]]))
}
function result(s: typeof initial, good: boolean) {
  const points = good ? 10 : -15
  return {
    score: s.score + points,
    penalties: s.penalties + (good ? 0 : 15),
    integrity: Math.max(0, s.integrity - (good ? 0 : 8)),
    stress: Math.max(0, Math.min(60, s.stress + (good ? -8 : 23))),
  }
}
export const useMissionStore = create<Mission>((set) => ({
  ...initial,
  log: (event) =>
    set((s) => ({
      events: [event, ...s.events].slice(0, 240),
      alerts: event.severity === 'INFO' ? s.alerts : [event, ...s.alerts].slice(0, 120),
    })),
  decide: (e, d) =>
    set((s) => {
      if (s.decisions[e.id] && s.decisions[e.id] !== 'Investigating') return s
      return {
        decisions: { ...bounded(s.decisions), [e.id]: d },
        ...(d === 'Investigating'
          ? {}
          : {
              alerts: s.alerts.filter((a) => a.id !== e.id),
              ...result(s, e.hostile === (d === 'Confirmed threat')),
            }),
      }
    }),
  respond: (id, index, correct) =>
    set((s) =>
      id in s.replies
        ? s
        : {
            corrupted: s.corrupted || (!correct && id === 'IT Admin'),
            replies: { ...s.replies, [id]: index },
            ...result(s, correct),
          },
    ),
  reset: () => set(initial),
}))
