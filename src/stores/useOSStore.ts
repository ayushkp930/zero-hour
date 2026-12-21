import { create } from 'zustand'
import { sound } from '../audio/SoundEngine'
export const apps = [
  'sentinel',
  'terminal',
  'sandbox',
  'comms',
  'netmap',
  'intel',
  'copilot',
  'wire',
  'strike',
] as const
export type AppId = (typeof apps)[number]
type Frame = { z: number; minimized: boolean }
type Windows = Partial<Record<AppId, Frame>>
type Toast = { id: number; message: string; danger: boolean }
const defaults = {
  windows: { sentinel: { z: 2, minimized: false }, comms: { z: 1, minimized: false } } as Windows,
  zIndex: 2,
  notifications: [] as Toast[],
  sample: '',
  sampleVersion: 0,
  docked: false,
  chosen: '',
  revision: 0,
  sshTarget: '',
  feed: 0,
  selectedNode: 'ws-hr-04',
}
let seq = 0
type OS = typeof defaults & {
  focus: (id: AppId) => void
  close: (id: AppId) => void
  minimize: (id: AppId) => void
  notify: (message: string, danger?: boolean) => void
  dismiss: (id: number) => void
  reset: () => void
}
export function top(w: Windows) {
  return apps.filter((id) => w[id] && !w[id]?.minimized).sort((a, b) => w[b]!.z - w[a]!.z)[0]
}
export const useOSStore = create<OS>((set) => ({
  ...defaults,
  focus: (id) =>
    set((s) => {
      if (top(s.windows) === id) return s
      if (!s.windows[id] || s.windows[id].minimized) sound.playWindowOpen()
      else sound.playKeyClick()
      return { zIndex: s.zIndex + 1, windows: { ...s.windows, [id]: { z: s.zIndex + 1, minimized: false } } }
    }),
  close: (id) =>
    set((s) => {
      sound.playKeyClick()
      const windows = { ...s.windows }
      delete windows[id]
      return { windows, ...(id === 'copilot' ? { docked: false } : {}) }
    }),
  minimize: (id) =>
    set((s) => {
      sound.playKeyClick()
      return s.windows[id] ? { windows: { ...s.windows, [id]: { ...s.windows[id], minimized: true } } } : s
    }),
  notify: (message, danger = false) =>
    set((s) => ({ notifications: [...s.notifications, { id: ++seq, message, danger }].slice(-3) })),
  dismiss: (id) => set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),
  reset: () => set(defaults),
}))
