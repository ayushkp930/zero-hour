import { isTauri } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { Maximize } from 'lucide-react'
import { useEffect, useState } from 'react'
export async function toggleDisplay() {
  if (isTauri()) {
    const win = getCurrentWindow()
    await win.setFullscreen(!(await win.isFullscreen()))
  } else if (document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
export function DisplayButton() {
  const [failed, set] = useState(false)
  return (
    <button
      className="displayButton"
      onClick={() =>
        toggleDisplay().then(
          () => set(false),
          () => set(true),
        )
      }
    >
      <Maximize size={15} />
      {failed ? 'Fullscreen unavailable' : 'Toggle fullscreen'} <kbd>F11</kbd>
    </button>
  )
}
export function useFullscreen() {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'F11' || !isTauri()) return
      e.preventDefault()
      if (!e.repeat)
        void toggleDisplay().catch(() => window.alert('Fullscreen unavailable. Use the maximize control.'))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
}
