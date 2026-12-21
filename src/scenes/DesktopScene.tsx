import hearing from '../missions/night2_hearing.json'
import staging from '../missions/staging.json'
import { parseMission } from '../missions/types'
import { night, selectedMission } from '../missions/types'
import { useLayoutEffect, useRef, useState } from 'react'
import { sound } from '../audio/SoundEngine'
import { useGameStore } from '../stores/useGameStore'
import { useMissionStore } from '../stores/useMissionStore'
import { useOSStore, apps, top } from '../stores/useOSStore'
import { MissionEngine } from '../engine/MissionEngine'
import { useShift } from '../stores/useShift'
import { Debrief, ShiftPanels } from './ShiftPanels'

import { WindowFrame } from '../os/WindowFrame'
import { Modal, Taskbar, ThreatHUD, NotificationToast } from '../os/Chrome'
import { registry } from '../os/registry'
import '../styles/shell.css'
import '../styles/window.css'
import '../styles/apps.css'
import '../styles/advanced.css'
import '../styles/intel.css'
import '../styles/sentinel.css'
import '../styles/mission.css'
import '../styles/operations.css'
import '../styles/prism.css'
import '../styles/glass.css'
export function DesktopScene() {
  const [attempt, retry] = useState(0)
  return <Workstation key={attempt} retry={() => retry(attempt + 1)} />
}
function Workstation({ retry }: { retry: () => void }) {
  const ending = useShift((s) => s.ending)
  const { parallax } = useGameStore()

  const { windows, focus, docked } = useOSStore()
  const pinned = docked && windows.copilot && !windows.copilot.minimized
  const { threatLevel, seconds } = useGameStore()
  const stress = useMissionStore((s) => s.stress)
  const bpm = Math.round(65 + threatLevel * 0.54 + stress + Math.sin(seconds * 0.8) * 2)
  const area = useRef<HTMLDivElement>(null)
  const [size, resize] = useState({ width: 0, height: 0 })
  const [modal, show] = useState<'settings' | 'logout'>()
  useLayoutEffect(() => {
    let config = useGameStore.getState().mode === 'Pen-Test' ? parseMission(staging) : night
    if (useGameStore.getState().mode === 'Night 2') config = parseMission(hearing)
    let invalid = false
    if (useGameStore.getState().mode === 'Night 1')
      try {
        config = selectedMission()
      } catch {
        invalid = true
      }
    const stop = new MissionEngine(config).start(),
      el = area.current!
    if (invalid) useOSStore.getState().notify('Scenario validation failed • Loaded Night 1 instead', true)
    const measure = () => el.isConnected && resize({ width: el.clientWidth, height: el.clientHeight })
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    measure()
    function key(e: KeyboardEvent) {
      if (e.repeat || e.isComposing || useShift.getState().ending) return
      const surface = area.current?.closest('.surface')
      if (!surface || surface.hasAttribute('inert')) return
      if (e.key === 'Escape') {
        const close =
          surface.querySelector<HTMLButtonElement>('.closeBrief') ??
          surface.querySelector<HTMLButtonElement>('.front [aria-label="Close inspector"]')
        close?.click()
      }
      if (e.altKey && !e.ctrlKey && !e.shiftKey && /^Digit[1-6]$/.test(e.code)) {
        e.preventDefault()
        surface.querySelector<HTMLButtonElement>('.closeBrief')?.click()
        const id = apps[Number(e.code.slice(-1)) - 1]
        useOSStore.getState().focus(id)
        if (id === 'terminal') surface.querySelector<HTMLInputElement>('.prompt input')?.focus()
        return
      }
      if (!e.repeat && !e.ctrlKey && !e.altKey) sound.playKeyClick()
    }
    window.addEventListener('keydown', key)
    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener('keydown', key)
    }
  }, [])
  useLayoutEffect(() => {
    if (!parallax && area.current) area.current.style.transform = 'none'
  }, [parallax])
  if (ending && size.width > 0)
    return (
      <div className="shell">
        <Debrief retry={retry} />
      </div>
    )
  return (
    <div
      data-map={windows.netmap && !windows.netmap.minimized ? 'visible' : undefined}
      className={'shell' + (bpm >= 110 ? ' stressed' : '')}
      style={{ animationDuration: 60 / bpm + 's' }}
      onClickCapture={(e) => {
        if ((e.target as Element).closest('button')) sound.playKeyClick()
      }}
      onPointerMove={(e) => {
        if (
          !parallax ||
          (windows.netmap && !windows.netmap.minimized) ||
          e.buttons ||
          !area.current ||
          (e.target as HTMLElement).closest('.mapstage')
        )
          return
        const tilt = (v: number) => Math.max(-1.2, Math.min(1.2, (v - 0.5) * 2.4))
        area.current.style.transform =
          'perspective(4200px) rotateX(' +
          tilt(0.5 - (e.clientY / innerHeight - 0.5)) +
          'deg) rotateY(' +
          tilt(e.clientX / innerWidth) +
          'deg)'
      }}
    >
      <div className="surface" inert={!!modal}>
        <ThreatHUD bpm={bpm} />
        <ShiftPanels />
        <div
          className="workarea"
          style={pinned ? { marginRight: 'calc(clamp(345px,27vw,485px) + 3em)' } : {}}
          ref={area}
        >
          {!top(windows) && (
            <div className="wallpaper">
              <h2>AEGIS-OS</h2>
              <p>SECURITY OPERATIONS CENTER • 07</p>
              <div>
                {apps.map((id) => {
                  const { icon: Icon, title } = registry[id]
                  return (
                    <button key={id} onClick={() => focus(id)}>
                      <Icon />
                      {title}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
          {size.width > 0 &&
            apps.map(
              (id) =>
                !(pinned && id === 'copilot') && windows[id] && <WindowFrame key={id} id={id} {...size} />,
            )}
        </div>
        {pinned && (
          <div className="dock">
            <WindowFrame
              id="copilot"
              width={Math.min(485, Math.max(345, innerWidth * 0.27))}
              height={size.height}
            />
          </div>
        )}
        <NotificationToast />
        <Taskbar settings={() => show('settings')} logout={() => show('logout')} />
      </div>
      {modal && <Modal kind={modal} close={() => show(undefined)} />}
    </div>
  )
}
