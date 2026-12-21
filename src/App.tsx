import { useFullscreen } from './os/Fullscreen'
import { Atmosphere, useSkin } from './graphics/Atmosphere'
import { useEffect, useState } from 'react'
import { Activity, Volume2, VolumeX, Signal, ShieldCheck } from 'lucide-react'
import { useGameStore } from './stores/useGameStore'
import { sound } from './audio/SoundEngine'
import { ThreatShaderOverlay } from './graphics/ThreatShaderOverlay'
import { Boot, Call, GlobeIntro } from './scenes/Intro'
import { Login } from './scenes/Login'

import { DesktopScene } from './scenes/DesktopScene'
function SystemBar() {
  const { volume, effects } = useGameStore()
  const muted = useGameStore((s) => s.muted)
  const [now, set] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => set(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <svg width="34" height="36" viewBox="0 0 36 38" fill="currentColor" aria-hidden>
          <path d="M18 0 35 7 32 23 18 37 4 23 1 7 6 9 9 21 18 30 27 21 30 9 18 5 10 8 5 5Z" />
          <path d="M18 9 26 22 18 18 10 22Z" />
        </svg>
        <b>
          AEGIS<span>-OS</span>
        </b>
        <small>V.4.2</small>
      </div>
      <div className="flex items-center gap-5">
        <span className="status flex items-center gap-2">
          <Signal size={16} /> SYSTEM ONLINE
        </span>
        <time>{now.toISOString().slice(11, 19)} UTC</time>
        <button
          aria-label={!muted && volume ? 'Mute' : 'Enable audio'}
          onClick={() => {
            effects({ muted: !muted, volume: volume || 0.6 })
          }}
        >
          {!muted && volume ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </button>
      </div>
    </header>
  )
}
const events = [
  'LONDON   /   Unusual outbound traffic',
  'SINGAPORE   /   Multiple failed logins',
  'FRANKFURT   /   Endpoint isolated',
  'TOKYO   /   Privilege change detected',
  'DUBAI   /   Suspicious DNS activity',
  'NEW YORK   /   Session revoked',
]
function Feed() {
  const [index, set] = useState(0)
  useEffect(() => {
    const id = setInterval(() => set((i) => (i + 1) % events.length), 3500)
    return () => clearInterval(id)
  }, [])
  const [city, msg] = events[index].split('   /   ')
  return (
    <footer className="flex items-center gap-4">
      <Activity size={18} />
      <strong>THREAT FEED</strong>
      <i />
      <span className="incident" key={city}>
        <em /> {city} <span>/</span> {msg}
      </span>
      <div className="ml-auto flex items-center gap-2">
        <ShieldCheck size={16} /> SECURE LINK
      </div>
    </footer>
  )
}
export default function App() {
  useFullscreen()
  const skin = useSkin()
  const { theme, quality, scene, scanlines, glitchIntensity, threatLevel } = useGameStore()
  useEffect(() => {
    const unlock = () => void sound.unlock()
    window.addEventListener('click', unlock, true)
    window.addEventListener('keydown', unlock, true)
    return () => {
      window.removeEventListener('click', unlock, true)
      window.removeEventListener('keydown', unlock, true)
      sound.dispose()
    }
  }, [])
  return (
    <main
      style={skin}
      data-theme={theme}
      data-calm={threatLevel < 35 ? 'yes' : undefined}
      data-quality={quality}
      className={scene + (scanlines ? ' crt' : '') + (glitchIntensity > 0.5 ? ' tearing' : '')}
    >
      <div className="stars" />
      <Atmosphere />
      <div key={scene} className="cutLight" aria-hidden />
      <div className="orbit">
        <div />
      </div>
      <ThreatShaderOverlay />
      {scene !== 'DESKTOP' && <SystemBar />}
      {scene === 'BIOS_BOOT' && <Boot />}
      {scene === 'INTRO_GLOBE' && <GlobeIntro />}
      {scene === 'PANIC_CALL' && <Call />}
      {scene === 'OS_LOGIN' && <Login />}
      {scene === 'DESKTOP' && <DesktopScene />}
      {scene !== 'DESKTOP' && scene !== 'BIOS_BOOT' && <Feed />}
    </main>
  )
}
