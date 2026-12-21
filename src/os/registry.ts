import { WireTrace } from '../apps/WireTrace'
import { StrikeSuite } from '../apps/StrikeSuite'
import { NetMapApp } from '../apps/NetMapApp'
import { DarkNetBrowser } from '../apps/DarkNetBrowser'
import { AegisCopilot } from '../apps/AegisCopilot'
import {
  Waves,
  Crosshair,
  Network,
  GlobeLock,
  Bot,
  Radar,
  SquareTerminal,
  ScanSearch,
  Radio,
} from 'lucide-react'
import { SiemSentinel } from '../apps/SiemSentinel'
import { SecTerminal } from '../apps/SecTerminal'
import { HashSandbox } from '../apps/HashSandbox'
import { CommsAndCctv } from '../apps/CommsAndCctv'
export const registry = {
  wire: { title: 'WireTrace', icon: Waves, view: WireTrace },
  strike: { title: 'StrikeSuite', icon: Crosshair, view: StrikeSuite },
  netmap: { title: 'NetMap 3D', icon: Network, view: NetMapApp },
  intel: { title: 'DarkNet Intel', icon: GlobeLock, view: DarkNetBrowser },
  copilot: { title: 'Aegis Co-Pilot', icon: Bot, view: AegisCopilot },
  sentinel: { title: 'SIEM Sentinel', icon: Radar, view: SiemSentinel },
  terminal: { title: 'SEC-Term', icon: SquareTerminal, view: SecTerminal },
  sandbox: { title: 'HashScan', icon: ScanSearch, view: HashSandbox },
  comms: { title: 'Comms & CCTV', icon: Radio, view: CommsAndCctv },
}
