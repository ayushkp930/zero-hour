import { memo, type CSSProperties } from 'react'
import { useGameStore } from '../stores/useGameStore'
import { palettes } from './palette'
export function useSkin() {
  const { quality, theme, threatLevel, glow } = useGameStore()
  const p = palettes[theme]
  return {
    '--base': p.base,
    '--cyan': p.main,
    '--secondary': p.second,
    '--pink': p.signal,
    '--amber': p.gold,
    '--bloom': glow * (quality === 'High' ? 1 : 0.36),
    '--haze': threatLevel < 30 ? p.main : threatLevel < 55 ? p.second : threatLevel < 75 ? p.gold : '#ff2a4b',
  } as CSSProperties
}
export const Atmosphere = memo(function Atmosphere() {
  return (
    <div className="lighting" aria-hidden>
      {Array.from({ length: 42 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 61.8) % 100) + '%',
            top: ((i * i * 5.71) % 100) + '%',
            animationDuration: 10 + (i % 13) + 's',
            animationDelay: -i + 's',
          }}
        />
      ))}
    </div>
  )
})
