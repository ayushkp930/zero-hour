import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  GlobeLock,
  LockKeyhole,
  KeyRound,
  MessagesSquare,
  FileLock2,
} from 'lucide-react'
import { useOSStore } from '../../stores/useOSStore'
import { sound } from '../../audio/SoundEngine'
const feeds = [
  { name: 'Breach Market', address: 'market.onion', icon: KeyRound, category: 'Credential leaks' },
  { name: 'KRONOS_LOCK', address: 'kronos.onion', icon: MessagesSquare, category: 'Ransomware forum' },
  { name: 'The Annex', address: 'annex.onion', icon: FileLock2, category: 'Encrypted thread' },
]
const leaks = [
  ['j.lane', 'Cobalt!44-sim', 'HR / ws-hr-04'],
  ['d.park', 'R3lay?8-sim', 'IT / AUTH-01'],
  ['m.reyes', 'Shift#9-sim', 'SOC / SOC-07'],
]
const forum = [
  [
    '23:38',
    'patchwork',
    'The HR batch sold twice. Lane’s workstation checked in at midnight on the rehearsal clock.',
  ],
  [
    '23:46',
    'KRONOS_LOCK',
    'Watch the real clock. ws-hr-04 calls home on 443. The auth noise on 22 is a distraction.',
  ],
  [
    '23:51',
    'stitch',
    'The vault snapshot starts at 02:10. ICU records travel on 5432. Who paid for the second copy?',
  ],
  ['23:55', 'KRONOS_LOCK', 'Ask the board. They gave us a list of patient IDs before we had a foothold.'],
]
const annex = [
  [
    '22:04',
    'Archivist',
    'The board minutes say all research exports were anonymized. The manifest still has a column for full names.',
  ],
  [
    '22:13',
    'Witness 06',
    'Finance billed a second copy to Annex Analytics. No patient consent forms in the folder. Check the vault at 02:10.',
  ],
  [
    '22:26',
    'Archivist',
    'The chair ordered the manifest deleted after the incident. Could the ransom be cover for an earlier transfer?',
  ],
  [
    '22:39',
    'Witness 06',
    'I moved the only audit copy to srv-backup-01. Preserve it. Someone changed the assistant’s trust policy.',
  ],
]
export function DarkNetBrowser() {
  const index = useOSStore((s) => s.feed)
  const [address, type] = useState(feeds[index].address),
    [error, show] = useState(false)
  const [history, save] = useState([index]),
    [pos, move] = useState(0)
  const feed = feeds[index],
    Icon = feed.icon
  function open(i: number, at?: number) {
    if (i < 0) {
      show(true)
      sound.playAlertLow()
      return
    }
    if (at === undefined && i !== index) {
      save([...history.slice(0, pos + 1), i])
      move(pos + 1)
    } else if (at !== undefined) move(at)
    show(false)
    type(feeds[i].address)
    useOSStore.setState({ feed: i })
  }
  return (
    <div className="intelBrowser">
      <form
        className="address"
        onSubmit={(e) => {
          e.preventDefault()
          const key = address
            .toLowerCase()
            .trim()
            .replace(/^https?:\/\//, '')
            .replace(/\/$/, '')
          open(feeds.findIndex((f) => f.address === key))
        }}
      >
        <button type="button" title="Back" disabled={!pos} onClick={() => open(history[pos - 1], pos - 1)}>
          <ArrowLeft />
        </button>
        <button
          type="button"
          title="Forward"
          disabled={pos === history.length - 1}
          onClick={() => open(history[pos + 1], pos + 1)}
        >
          <ArrowRight />
        </button>
        <label>
          <GlobeLock />
          <input
            aria-label="Onion address"
            autoComplete="off"
            spellCheck={false}
            value={address}
            onFocus={(e) => e.target.select()}
            onChange={(e) => type(e.target.value)}
          />
        </label>
        <button>Go</button>
      </form>
      <div className="intelnav">
        {feeds.map(({ name, icon: Glyph }, i) => (
          <button key={name} className={i === index && !error ? 'current' : ''} onClick={() => open(i)}>
            <Glyph />
            {name}
          </button>
        ))}
      </div>
      <div key={index} className="scroll">
        {error ? (
          <p className="bad">Unknown mirror. Choose one of the three indexed feeds.</p>
        ) : (
          <>
            <div className="intelLead">
              <Icon />
              <div>
                <h3>{feed.category}</h3>
                <h2>{feed.name}</h2>
              </div>
              <small>
                <LockKeyhole /> {index === 2 ? 'Session key verified' : 'Mirror online'}
              </small>
            </div>
            {index === 0 ? (
              <>
                <p>St. Jude Metro Hospital &nbsp; / &nbsp; Staff directory • Lot 07</p>
                <table>
                  <thead>
                    <tr>
                      <th>Account</th>
                      <th>Password</th>
                      <th>Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaks.map(([name, password, host]) => (
                      <tr key={name}>
                        <td>{name}@orison.invalid</td>
                        <td>{password}</td>
                        <td>{host}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p>Seller note • Watch for fake reset requests from the IT desk.</p>
              </>
            ) : (
              (index === 1 ? forum : annex).map(([time, name, text]) => (
                <article key={time}>
                  <time>{time}</time>
                  <div>
                    <b>{name}</b>
                    <p>{text}</p>
                  </div>
                </article>
              ))
            )}
            <button className="choice" onClick={() => open((index + 1) % 3)}>
              Related feed / {feeds[(index + 1) % 3].name} <ArrowRight />
            </button>
          </>
        )}
      </div>
      <div className="intelFoot">
        SIMULATED ONION NETWORK &nbsp; / &nbsp; OFFLINE ARCHIVE &nbsp; • &nbsp; FICTIONAL RECORDS
      </div>
    </div>
  )
}
