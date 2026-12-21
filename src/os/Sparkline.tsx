import { useState, useEffect } from 'react'
import { useNetworkStore } from '../stores/useNetworkStore'
import { useGameStore } from '../stores/useGameStore'
function reading(i: number) {
  const s = useNetworkStore.getState()
  const active = s.processes.filter((p) => !s.hosts.some((h) => h.id === p.host && h.isolated))
  const busy = active.reduce((sum, p) => sum + p.cpu, 0)
  const load = useGameStore.getState().threatLevel
  return [
    Math.min(98, Math.round(9 + busy * 0.24 + Math.abs(Math.sin(i * 0.72)) * 13)),
    Math.round(active.length * (2 + Math.sin(i * 0.92) + Math.sin(i * 0.31)) + 0.45 * load),
  ]
}
export function Sparkline() {
  const [samples, set] = useState(() => Array.from({ length: 29 }, (_, i) => reading(i)))
  useEffect(() => {
    let i = 29
    const timer = setInterval(() => {
      const n = reading(i++)
      set((s) => [...s.slice(1), n])
    }, 800)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="spark" title="Simulated CPU utilization and network traffic">
      <svg viewBox="0 0 112 40">
        {[1, 0].map((k) => (
          <polyline
            key={k}
            fill="none"
            stroke={k ? 'var(--highlight)' : 'var(--cyan)'}
            strokeWidth="1.7"
            points={samples
              .map((s, i) => i * 4 + ',' + (39 - Math.min(37, s[k] * (k ? 0.35 : 0.5))))
              .join(' ')}
          />
        ))}
      </svg>
      <div>
        CPU {samples.at(-1)![0]}%<br /> NET {samples.at(-1)![1]}K
      </div>
    </div>
  )
}
