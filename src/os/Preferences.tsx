import { DisplayButton } from './Fullscreen'
import { useGameStore, themes } from '../stores/useGameStore'
export function Preferences() {
  const { theme, guided, glow, volume, muted, scanlines, parallax, quality, effects } = useGameStore()
  return (
    <div className="preferences">
      <div className="themePicker" role="group" aria-label="OS theme">
        {themes.map((t, i) => (
          <button
            key={t}
            type="button"
            title={t}
            aria-label={t}
            aria-pressed={t === theme}
            onClick={() => effects({ theme: t })}
          >
            <i />
            {['Prism', 'Deus Gold', 'Crimson'][i]}
          </button>
        ))}
      </div>
      <div className="themeName">{theme}</div>
      <label>
        MASTER VOLUME <output>{Math.round(volume * 100)}%</output>
        <input
          aria-label="Master volume"
          type="range"
          value={Math.round(volume * 100)}
          onChange={(e) => effects({ volume: +e.target.value / 100 })}
        />
      </label>
      <label>
        Mute
        <input type="checkbox" checked={muted} onChange={(e) => effects({ muted: e.target.checked })} />
      </label>
      <label>
        CRT scanlines
        <input
          type="checkbox"
          checked={scanlines}
          onChange={(e) => effects({ scanlines: e.target.checked })}
        />
      </label>
      <label>
        2.5D parallax
        <input type="checkbox" checked={parallax} onChange={(e) => effects({ parallax: e.target.checked })} />
      </label>
      <label>
        Graphics quality
        <select
          value={quality}
          onChange={(e) => effects({ quality: e.target.value === 'Low' ? 'Low' : 'High' })}
        >
          <option>Low</option>
          <option>High</option>
        </select>
      </label>
      <label>
        Glow intensity <output>{Math.round(glow * 100)}%</output>
        <input
          aria-label="Glow intensity"
          type="range"
          value={Math.round(glow * 100)}
          onChange={(e) => effects({ glow: +e.target.value / 100 })}
        />
      </label>
      <label>
        First Shift Guided Hints
        <input type="checkbox" checked={guided} onChange={(e) => effects({ guided: e.target.checked })} />
      </label>
      <DisplayButton />
      <small className="keylegend">
        Alt+1–6 · Focus apps in taskbar order &nbsp; / &nbsp; Ctrl+L · Clear terminal &nbsp; / &nbsp; Esc ·
        Close panel
      </small>
    </div>
  )
}
