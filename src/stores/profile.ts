import { z } from 'zod'
export const key = 'aegis.profile.v1'
const profile = z.object({
  credits: z.number().int().nonnegative(),
  endings: z.array(z.string()),
  unlockedNights: z.array(z.number().int().positive()).min(1),
})
export function readProfile() {
  try {
    return profile.parse(JSON.parse(localStorage.getItem(key) ?? 'null'))
  } catch {
    return { credits: 0, endings: [] as string[], unlockedNights: [1] }
  }
}
export function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    return false
  }
  return true
}
export function best(key: string) {
  try {
    const value = Number(localStorage.getItem(key))
    return Number.isSafeInteger(value) && value > 0 ? value : 0
  } catch {
    return 0
  }
}
