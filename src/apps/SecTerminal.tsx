import { useCounter } from '../engine/CounterOps'
import { useEffect, useRef, useState } from 'react'
import { BookOpen, ChevronRight } from 'lucide-react'
import { TerminalParser, guide } from '../engine/TerminalParser'
import { useOSStore } from '../stores/useOSStore'
import { useNetworkStore } from '../stores/useNetworkStore'
import { sound } from '../audio/SoundEngine'
type Row = { text: string; error?: boolean }
export function SecTerminal({ active }: { active: boolean }) {
  const { job, progress } = useCounter()
  const [term] = useState(() => new TerminalParser())
  const [rows, set] = useState<Row[]>([
    {
      text:
        'SEC-Term / SOC-07   •   Type help or select a runbook command.\nHosts   ' +
        useNetworkStore
          .getState()
          .hosts.map((h) => h.id)
          .join('   '),
    },
  ])
  const [value, type] = useState(''),
    [open, toggle] = useState(true),
    [busy, wait] = useState(false)
  const input = useRef<HTMLInputElement>(null),
    scroll = useRef<HTMLDivElement>(null)
  const history = useRef<string[]>([]),
    at = useRef(0)
  const prompt = 'analyst@' + term.host + ':' + term.cwd + '$ '
  useEffect(() => {
    if (active && !busy) input.current?.focus()
  }, [active, busy])
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight
  }, [rows, active])
  const target = useOSStore((s) => s.sshTarget)
  const hosts = useNetworkStore((s) => s.hosts)
  useEffect(() => {
    if (
      term.host !== useNetworkStore.getState().sample.host &&
      hosts.some((h) => h.id === term.host && h.isolated)
    ) {
      term.host = 'SOC-07'
      term.cwd = '/home/analyst'
      set((old) => [...old, { text: 'Session closed • subnet isolated', error: true }])
    }
  }, [hosts, term])
  useEffect(() => {
    if (!busy && target && active && useOSStore.getState().sshTarget === target) {
      useOSStore.setState({ sshTarget: '' })
      void run('ssh ' + target)
    }
  }, [target, busy, active])
  async function run(line = value.trim()) {
    if (!line || busy) return
    if (history.current.length >= 200) history.current.shift()
    history.current.push(line)
    at.current = history.current.length
    type('')
    wait(true)
    let result: Row
    try {
      const text = await term.execute(line)
      result = { text }
      if (line === 'runbook') toggle((v) => !v)
      sound.playCommandSuccess()
    } catch (e) {
      result = { text: (e as Error).message, error: true }
      sound.playAlertLow()
    }
    set((old) => (line === 'clear' ? [] : [...old.slice(-150), { text: prompt + line }, result]))
    wait(false)
  }
  return (
    <div className="terminal split">
      <div className="console">
        <div className="toolbar">
          <span>SIMULATED SHELL</span>
          <button aria-expanded={open} onClick={() => toggle(!open)}>
            <BookOpen /> Runbook
          </button>
        </div>
        <div
          className="scroll"
          ref={scroll}
          onClick={() => {
            if (!getSelection()?.toString()) input.current?.focus()
          }}
        >
          {rows.map(({ text, error }, i) => (
            <pre key={i} className={error ? 'bad' : text.startsWith('analyst@') ? 'aqua' : ''}>
              {text}
            </pre>
          ))}
          {job && (
            <div className="opsProgress">
              {job} &nbsp; {progress}%<progress max={100} value={progress} />
            </div>
          )}
          <label className="prompt">
            {prompt}
            <input
              ref={input}
              disabled={busy}
              autoComplete="off"
              spellCheck={false}
              aria-label="Terminal command"
              value={value}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => {
                if (e.ctrlKey && e.key.toLowerCase() === 'l') {
                  e.preventDefault()
                  set([])
                  sound.playKeyClick()
                  return
                }
                if (e.key === 'Enter') void run()
                if (e.key === 'Tab') {
                  e.preventDefault()
                  const { line, matches } = term.complete(value)
                  type(line)
                  if (matches.length > 1) set((old) => [...old.slice(-150), { text: matches.join('  ') }])
                }
                if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                  e.preventDefault()
                  at.current = Math.max(
                    0,
                    Math.min(history.current.length, at.current + (e.key === 'ArrowUp' ? -1 : 1)),
                  )
                  type(history.current[at.current] ?? '')
                }
              }}
            />
          </label>
        </div>
      </div>
      {open && (
        <div className="guide scroll">
          <h3>Runbook • click to insert</h3>
          {guide.map(([line, hint]) => (
            <button
              key={line}
              onClick={() => {
                type(line)
                input.current?.focus()
              }}
            >
              <b>
                <ChevronRight />
                {line}
              </b>
              {hint}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
