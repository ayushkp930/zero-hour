import { memo, useRef, useState, type PointerEvent } from 'react'
import { Minus, Square, Copy, X } from 'lucide-react'
import { type AppId, top, useOSStore } from '../stores/useOSStore'
import { registry } from './registry'
import { sound } from '../audio/SoundEngine'
type Rect = { x: number; y: number; w: number; h: number }
function initial(id: AppId, w: number, h: number) {
  const left = Math.round(w * 0.635)
  switch (id) {
    case 'sentinel':
      return { x: 0, y: 0, w: left - 8, h }
    case 'comms':
      return { x: left + 8, y: 0, w: w - left - 8, h }
    case 'copilot':
      return { x: w * 0.56, y: h * 0.05, w: w * 0.4, h: h * 0.9 }
    case 'netmap':
      return { x: w * 0.06, y: h * 0.035, w: w * 0.88, h: h * 0.93 }
    case 'wire':
    case 'strike':
    case 'intel':
      return { x: w * 0.12, y: h * 0.07, w: w * 0.76, h: h * 0.86 }
    case 'sandbox':
      return { x: w * 0.235, y: h * 0.08, w: w * 0.53, h: h * 0.84 }
    case 'terminal':
      return { x: w * 0.08, y: h * 0.09, w: w * 0.71, h: h * 0.83 }
  }
}
function fit(rect: Rect, width: number, height: number, id: AppId) {
  const w = Math.min(
    width,
    Math.max(
      id === 'copilot' ? 340 : id === 'netmap' ? 760 : id === 'comms' ? 375 : id === 'sentinel' ? 660 : 620,
      rect.w,
    ),
  )
  const h = Math.min(height, Math.max(340, rect.h))
  return { w, h, x: Math.max(0, Math.min(rect.x, width - w)), y: Math.max(0, Math.min(rect.y, height - h)) }
}
function Frame({ id, width, height }: { id: AppId; width: number; height: number }) {
  const { windows, focus, close, minimize, docked } = useOSStore()
  const [rect, set] = useState<Rect>(),
    [max, expand] = useState(false)
  const drag = useRef<{ rect: Rect; px: number; py: number; resize: boolean } | undefined>(undefined)
  const [leaving, leave] = useState(false)
  const { title, icon: Icon, view: View } = registry[id]
  const active = top(windows) === id
  const win = windows[id]!
  const pinned = docked && id === 'copilot'
  const box = pinned
    ? { x: 0, y: 0, w: width, h: height }
    : max
      ? { x: 0, y: 0, w: width, h: height }
      : fit(rect ?? initial(id, width, height), width, height, id)
  function start(e: PointerEvent, resize = false) {
    if (pinned || max || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { rect: box, px: e.clientX, py: e.clientY, resize }
  }
  function move(e: PointerEvent) {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.px,
      dy = e.clientY - d.py,
      { x, y, w, h } = d.rect
    set(
      fit(
        d.resize
          ? { x, y, w: Math.min(width - x, w + dx), h: Math.min(height - y, h + dy) }
          : { x: x + dx, y: y + dy, w, h },
        width,
        height,
        id,
      ),
    )
  }
  function maximize() {
    if (pinned) return
    sound.playWindowOpen()
    expand(!max)
  }
  return (
    <section
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && leaving && e.animationName === 'retract') close(id)
      }}
      className={'frame backdrop-blur-md ' + (leaving ? 'leaving ' : '') + id + (active ? ' front' : '')}
      aria-label={title}
      style={{
        display: win.minimized ? 'none' : 'flex',
        zIndex: win.z,
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
      }}
      onPointerDownCapture={() => focus(id)}
      onFocusCapture={() => focus(id)}
      onPointerMove={move}
      onLostPointerCapture={() => (drag.current = undefined)}
    >
      <div className="titlebar">
        <div className="grab" onPointerDown={(e) => start(e)} onDoubleClick={maximize}>
          <Icon /> {title}
          <i className="statusLed" />
        </div>
        <button title="Minimize" onClick={() => minimize(id)}>
          <Minus />
        </button>
        {!pinned && (
          <button title={max ? 'Restore' : 'Maximize'} onClick={maximize}>
            {max ? <Copy /> : <Square />}
          </button>
        )}
        <button title="Close" onClick={() => leave(true)}>
          <X />
        </button>
      </div>
      <div className="content">
        <View active={active} />
      </div>
      {!pinned && !max && <div className="grip" title="Resize" onPointerDown={(e) => start(e, true)} />}
    </section>
  )
}

export const WindowFrame = memo(Frame)
