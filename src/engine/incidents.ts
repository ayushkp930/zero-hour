import { useGameStore } from '../stores/useGameStore'
import { useOSStore } from '../stores/useOSStore'
import { sound } from '../audio/SoundEngine'
export const clock = (seconds: number) => new Date(seconds * 1000).toISOString().slice(11, 19)
export function risk(delta: number) {
  const { effects, threatLevel } = useGameStore.getState()
  effects({ threatLevel: threatLevel + delta })
}
export function feedback(good: boolean, msg: string) {
  risk(good ? -5 : 18)
  if (good) sound.playCommandSuccess()
  else sound.playAlertCritical()
  useOSStore.getState().notify(msg, !good)
}
