import { best } from './profile'
import { create } from 'zustand'
import { night, type Mission, type Ending } from '../missions/types'
export const bestKey = 'aegis.endless.best'
export const blank = {
  elapsed: 0,
  actions: {} as Record<string, number>,
  ending: null as Ending | null,
  reason: '',
  earned: 0,
  clue: '',
  clueUntil: 0,
  mission: night as Mission,
  highScore: best(bestKey),
}
export const useShift = create(() => blank)
export function record(key: string) {
  useShift.setState((s) =>
    s.ending || Object.hasOwn(s.actions, key) ? s : { actions: { ...s.actions, [key]: s.elapsed } },
  )
}
export function complete(actions: Record<string, number>, keys: string[]) {
  return keys.every((k) => Object.hasOwn(actions, k))
}
