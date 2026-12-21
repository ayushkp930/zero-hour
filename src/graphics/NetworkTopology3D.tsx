import { useEffect, useRef, useState } from 'react'
import {
  Blocks,
  BrickWall,
  Database,
  Monitor,
  Server,
  ShieldCheck,
  Vault,
  RotateCcw,
  RadioTower,
} from 'lucide-react'
import { topology } from './topology'
import { colors, status, useNetworkStore } from '../stores/useNetworkStore'
import { useOSStore } from '../stores/useOSStore'
import { sound } from '../audio/SoundEngine'
const icons = [Blocks, BrickWall, ShieldCheck, Database, Server, Vault, Monitor, RadioTower]
export function selectNode(id: string) {
  useOSStore.setState({ selectedNode: id })
  sound.playKeyClick()
}
export function NetworkTopology3D() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const runtime = useRef<ReturnType<typeof topology>>(undefined)
  const network = useNetworkStore()
  const selected = useOSStore((s) => s.selectedNode)
  const paused = useOSStore((s) => s.windows.netmap?.minimized)
  const [failed, fail] = useState(false)
  useEffect(() => {
    const el = canvas.current!
    const labels = Array.from(el.parentElement!.querySelectorAll<HTMLElement>('.node'))
    const engine = topology(el, labels, selectNode)
    runtime.current = engine
    if (!engine) fail(true)
    return () => {
      engine?.dispose()
      runtime.current = undefined
    }
  }, [network.map])
  useEffect(() => {
    const sync = () => runtime.current?.play(!paused && !document.hidden)
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      runtime.current?.play(false)
    }
  }, [paused, network.map])
  return (
    <div className={'mapstage' + (failed ? ' fallback' : '')}>
      <canvas ref={canvas} aria-label="Facility topology" />
      {network.map.map((id, i) => {
        const host = network.hosts.find((h) => h.id === id)!
        const Icon = icons[i],
          state = status(network, host)
        return (
          <button
            key={id}
            aria-label={host.name}
            aria-pressed={selected === id}
            className={'node ' + state}
            style={{
              color: id === 'DECOY-08' ? 'var(--pink)' : state === 'Healthy' ? 'var(--cyan)' : colors[state],
            }}
            onClick={() => selectNode(id)}
          >
            <span>
              <Icon />
              <strong>{host.name}</strong>
            </span>
          </button>
        )
      })}
      <button className="resetMap" title="Reset camera" onClick={() => runtime.current?.reset()}>
        <RotateCcw />
      </button>
      <div className="mapHint">
        {failed ? 'WebGL unavailable • list mode' : 'Drag to orbit   /   Scroll to zoom'}
      </div>
    </div>
  )
}
