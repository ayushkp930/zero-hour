import { key, readProfile, save } from './profile'
import { z } from 'zod'
export const themes = ['CYBERPUNK_PRISM', 'DEUS_GOLD', 'CRIMSON_OVERDRIVE'] as const
const settings = z.object({
  guided: z.boolean().default(false),
  theme: z.enum(themes).default('CYBERPUNK_PRISM'),
  glow: z.number().min(0).max(1).default(0.8),
  volume: z.number().min(0).max(1),
  muted: z.boolean(),
  parallax: z.boolean(),
  scanlines: z.boolean(),
  quality: z.enum(['Low', 'High']),
})
const storageKey = 'aegis.settings.v1'
function read() {
  try {
    return settings.parse(JSON.parse(localStorage.getItem(storageKey) ?? '{}'))
  } catch {
    return {
      guided: false,
      theme: themes[0],
      glow: 0.8,
      volume: 0.6,
      muted: false,
      scanlines: true,
      parallax: true,
      quality: 'High' as const,
    }
  }
}
import { create } from 'zustand'
const next = {
  BIOS_BOOT: 'INTRO_GLOBE',
  INTRO_GLOBE: 'PANIC_CALL',
  PANIC_CALL: 'OS_LOGIN',
  OS_LOGIN: 'DESKTOP',
  DESKTOP: 'OS_LOGIN',
} as const
export type Scene = keyof typeof next
export type Mode = 'Night 2' | 'Night 1' | 'Endless' | 'Pen-Test'
type Game = z.infer<typeof settings> & {
  scene: Scene
  mode: Mode
  seconds: number
  unlockedNights: number[]
  credits: number
  endings: string[]
  threatLevel: number
  glitchIntensity: number
  scanlines: boolean
  volume: number
  advance: (from: Scene, mode?: Mode) => void
  replay: () => void
  tick: () => void
  award: (credits: number, ending?: string) => void
  effects: (
    change: Partial<
      Pick<
        Game,
        | 'threatLevel'
        | 'glitchIntensity'
        | 'scanlines'
        | 'volume'
        | 'muted'
        | 'parallax'
        | 'quality'
        | 'theme'
        | 'glow'
        | 'guided'
      >
    >,
  ) => void
}
const threat = { BIOS_BOOT: 0, INTRO_GLOBE: 28, PANIC_CALL: 87, OS_LOGIN: 12, DESKTOP: 20 }
const clamp = (n: number, max = 1) => Math.min(max, Math.max(0, n))
export const useGameStore = create<Game>((set) => ({
  scene: 'BIOS_BOOT',
  mode: 'Night 1',
  seconds: 0,
  ...readProfile(),
  threatLevel: 0,
  glitchIntensity: 0,
  ...read(),
  advance: (from, mode) =>
    set((s) =>
      s.scene !== from
        ? s
        : {
            scene: next[from],
            mode: mode ?? s.mode,
            seconds: 0,
            threatLevel: threat[next[from]],
            glitchIntensity: from === 'INTRO_GLOBE' ? 1 : 0,
          },
    ),
  replay: () => set({ scene: 'BIOS_BOOT', threatLevel: 0, glitchIntensity: 0, seconds: 0 }),
  tick: () =>
    set((s) => ({ seconds: s.mode === 'Endless' ? s.seconds + 1 : Math.min(21600, s.seconds + 1) })),
  award: (amount, name) =>
    set((s) => ({
      credits: s.credits + amount,
      unlockedNights:
        s.mode === 'Night 1' && name === 'VICTORY'
          ? [...new Set([...s.unlockedNights, 2])]
          : s.unlockedNights,
      endings: name ? [...new Set([...s.endings, s.mode === 'Night 2' ? 'N2-' + name : name])] : s.endings,
    })),
  effects: (p) =>
    set((s) => ({
      ...p,
      threatLevel: clamp(p.threatLevel ?? s.threatLevel, 100),
      volume: clamp(p.volume ?? s.volume),
      glitchIntensity: clamp(p.glitchIntensity ?? s.glitchIntensity),
    })),
}))

useGameStore.subscribe((state, previous) => {
  if (
    state.credits !== previous.credits ||
    state.endings !== previous.endings ||
    state.unlockedNights !== previous.unlockedNights
  ) {
    const { credits, endings, unlockedNights } = state
    save(key, JSON.stringify({ credits, endings, unlockedNights }))
  }
  if (
    state.guided !== previous.guided ||
    state.theme !== previous.theme ||
    state.glow !== previous.glow ||
    state.volume !== previous.volume ||
    state.muted !== previous.muted ||
    state.scanlines !== previous.scanlines ||
    state.quality !== previous.quality ||
    state.parallax !== previous.parallax
  ) {
    save(storageKey, JSON.stringify(settings.parse(state)))
  }
})
