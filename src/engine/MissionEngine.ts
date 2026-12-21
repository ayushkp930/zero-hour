import { save } from '../stores/profile'
import { resetOps, useCounter } from './CounterOps'
import { sound } from '../audio/SoundEngine'
import { useGameStore as game } from '../stores/useGameStore'
import { useNetworkStore as net } from '../stores/useNetworkStore'
import { useMissionStore as mission } from '../stores/useMissionStore'
import { useOSStore as os } from '../stores/useOSStore'
import { useShift as shift, blank, bestKey, complete, record } from '../stores/useShift'
import { night, type Mission, type MissionEvent, type Ending } from '../missions/types'
import { hashes } from './VirtualFS'
import { clock, risk } from './incidents'
import { ambient, endless } from './traffic'

export class MissionEngine {
  private fired = new Set<string>()
  private running = false
  private timer?: number
  private busy = false
  private catchUp = false
  private endless = false
  private lab = false
  private elapsed = 0
  private config: Mission
  constructor(config: Mission = night) {
    this.config = config
  }
  start() {
    resetOps()
    this.lab = game.getState().mode === 'Pen-Test'
    this.running = true
    this.endless = game.getState().mode === 'Endless'
    game.setState({ seconds: 0, threatLevel: 14, glitchIntensity: 0 })
    shift.setState({ ...blank, mission: this.config, highScore: shift.getState().highScore })
    mission.getState().reset()
    os.getState().reset()
    net.getState().reset(this.config)
    os.setState({ selectedNode: this.config.sample.host })
    if (this.lab) os.setState({ windows: { strike: { z: 2, minimized: false } }, zIndex: 2 })
    for (let i = 35; i > 0; i--) ambient(-i * (this.endless ? 8 : 103))
    this.tick()
    const unsubNet = net.subscribe((s, old) => {
      for (const p of old.processes)
        if (!s.processes.some((n) => n.host === p.host && n.pid === p.pid))
          record('kill:' + p.host + ':' + p.pid)
      for (const h of s.hosts) if (h.isolated) record('isolate:' + h.id)
      for (const rule of s.rules)
        if (rule.action === 'deny') {
          record('deny:' + rule.destination + ':' + rule.source)
          if (
            rule.source !== this.config.sample.ip ||
            rule.destination === this.config.sample.host ||
            rule.destination === this.config.hosts.find((h) => h.subnet === 'Perimeter')?.id
          )
            record('block:' + rule.source)
        }
      if (s.cctv.locked) record('lock')
    })
    const unsubMission = mission.subscribe((s, p) => {
      if (this.endless && s.score > shift.getState().highScore) {
        shift.setState({ highScore: s.score })
        save(bestKey, String(s.score))
      }
      if (!this.endless && s.decisions !== p.decisions)
        for (const [id, d] of Object.entries(s.decisions)) {
          if (p.decisions[id] !== d)
            record(
              (d === 'Confirmed threat'
                ? 'confirmed:'
                : d === 'False positive'
                  ? 'dismissed:'
                  : 'investigate:') + id,
            )
        }
      if (s.replies !== p.replies)
        for (const [id, i] of Object.entries(s.replies)) record('reply:' + id + ':' + i)
    })
    const unsubAction = shift.subscribe((s, p) => {
      if (s.actions === p.actions || this.busy || this.endless) return
      if (this.lab) {
        if ('report' in s.actions)
          this.finish(
            'VICTORY',
            'Authorized exercise completed. Evidence retained and simulated export revoked.',
          )
        return
      }
      this.evaluate()
    })
    const origin = performance.now()
    this.timer = window.setInterval(() => {
      const now = Math.floor((performance.now() - origin) / 1000)
      while (this.running && this.elapsed < now) {
        this.elapsed++
        this.catchUp = this.elapsed < now
        this.tick()
        this.catchUp = false
      }
    }, 250)
    return () => {
      this.running = false
      clearInterval(this.timer)
      resetOps()
      unsubAction()
      unsubMission()
      unsubNet()
    }
  }
  private tick() {
    const t = this.elapsed,
      m = this.config
    shift.setState({ elapsed: t })
    game.setState({
      seconds: this.endless || this.lab ? t : Math.min(21600, Math.floor((t * 21600) / m.duration)),
    })
    if (this.lab) return
    if (this.endless) {
      if (t % 4 === 0 && !this.catchUp) endless(t)
      return
    }
    if (t % 2 === 0 && t) ambient(game.getState().seconds)
    this.evaluate()
    if (!this.running) return
    const { actions, clueUntil } = shift.getState()
    const danger = m.deadlines.find((d) => d.from <= t && t < d.to && !complete(actions, d.required))
    const fraction = danger ? (t - danger.from) / (danger.to - danger.from) : 0
    if (danger) {
      if (t % 5 === 0) risk(useCounter.getState().zone ? 1 : 2)
      if (!this.catchUp && (t === danger.from || t % (fraction > 0.7 ? 5 : 12) === 0))
        sound.playRansomwareAlarm()
    }
    const stress = mission.getState().stress
    mission.setState({ stress: Math.max(0, Math.min(60, stress + (danger ? 1 : -1))) })
    game.getState().effects({ glitchIntensity: t < clueUntil ? 0.55 : danger ? 0.06 + fraction * 0.5 : 0 })
    if (t >= m.duration) {
      if (complete(actions, m.required))
        this.finish(
          'VICTORY',
          '06:00 • Day shift accepted the incident handover. ICU monitoring remains online.',
        )
      else this.finish('RANSOMWARE', 'Containment incomplete at handover.')
    }
  }
  private evaluate() {
    if (!this.running) return
    this.busy = true
    const { actions } = shift.getState()
    for (const e of this.config.events) {
      if (
        this.fired.has(e.id) ||
        e.at > this.elapsed ||
        !complete(actions, e.when ?? []) ||
        e.unless?.some((k) => k in actions) ||
        (e.any && !e.any.some((k) => k in actions))
      )
        continue
      this.fired.add(e.id)
      this.dispatch(e)
      if (!this.running) break
    }
    this.busy = false
    if (!this.running) return
    if (mission.getState().integrity <= 0)
      return this.finish('FIRED', 'Facility integrity collapsed following unsafe decisions.')
    for (const d of this.config.deadlines) {
      if (this.elapsed < d.to || complete(actions, d.required)) continue
      const missing = this.config.goals.filter((g) => d.required.includes(g.key) && !(g.key in actions))
      return this.finish(
        'RANSOMWARE',
        d.label + ' deadline missed. Outstanding work • ' + missing.map((g) => g.label).join(', '),
      )
    }
  }
  private dispatch(e: MissionEvent) {
    const s = net.getState(),
      a = e.alert,
      time = game.getState().seconds
    const sample = this.config.sample
    if (e.trap) record('bad:' + e.trap)
    if (e.allow && !s.rules.some((r) => r.action === 'deny' && r.source === sample.ip)) {
      const destination = this.config.hosts.find((h) => h.subnet === 'Perimeter')?.id ?? sample.host
      s.update({ rules: [...s.rules, { destination, source: sample.ip, action: 'allow' }] })
    }
    if (e.drop) s.hosts.find((h) => h.id === sample.host)!.fs.files[sample.path] = sample.body
    if (e.spawn) s.update({ processes: [...s.processes, e.spawn] })
    if (e.cpu && a)
      s.update({
        processes: s.processes.map((p) =>
          p.host === a.host && p.name === a.child ? { ...p, cpu: e.cpu! } : p,
        ),
      })
    if (e.motion && !s.cctv.locked) {
      s.update({ cctv: { ...s.cctv, motion: true } })
      os.getState().focus('comms')
    }
    if (a) {
      const host = s.hosts.find((h) => h.id === a.host)!
      mission.getState().log({
        ...a,
        id: e.id,
        time,
        src: a.src ?? host.ip,
        dst: a.dst ?? host.ip,
        parent: a.parent ?? 'systemd',
        command: a.command ?? a.child,
        hash: a.hash ?? hashes[1],
      })
      host.fs.files['/var/log/syslog'] += '\n' + clock(time) + ' ' + a.host + ' ' + a.child + ': ' + a.message
      if (!this.catchUp && a.severity === 'CRITICAL') sound.playAlertCritical()
      else if (!this.catchUp && a.severity === 'WARN') sound.playAlertLow()
    }
    if (e.clue) {
      shift.setState({ clue: e.clue, clueUntil: this.elapsed + 9 })
      if (!this.catchUp) sound.playGlitchBurst()
    }
    if (e.damage || e.penalty)
      mission.setState((p) => ({
        integrity: Math.max(0, p.integrity - (e.damage ?? 0)),
        penalties: p.penalties + (e.penalty ?? 0),
        score: p.score - (e.penalty ?? 0),
        stress: Math.min(60, p.stress + 18),
      }))
    if (e.notice && !this.catchUp) os.getState().notify(e.notice, !!(e.damage || e.motion || e.ending))
    if (e.threat) risk(e.threat)
    if (e.ending) this.finish(e.ending, e.notice ?? e.ending)
  }
  private finish(ending: Ending, reason: string) {
    if (!this.running) return
    this.running = false
    clearInterval(this.timer)
    if (ending === 'RANSOMWARE') mission.setState({ integrity: 0 })
    const earned =
      ending === 'VICTORY'
        ? Math.max(
            0,
            200 +
              (game.getState().mode==='Night 1' && 'contained' in shift.getState().actions ? 150 : 0) +
              mission.getState().score +
              mission.getState().integrity,
          )
        : 0
    shift.setState({ ending, reason, earned })
    game.getState().award(earned, ending)
    game.getState().effects({ threatLevel: ending === 'VICTORY' ? 0 : 95, glitchIntensity: 0 })
    sound.playEnding(ending === 'VICTORY')
  }
}
