import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
mkdirSync('work', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: [] })
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  const errors = []
  p.on('pageerror', (e) => {
    console.log(e)
    errors.push(e)
  })
  p.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) {
      console.log(m.text())
      if (m.type() === 'error') errors.push(m.text())
    }
  })
  p.setDefaultTimeout(7000)
  const el = (s) => p.locator(s).first()
  const click = (s) => el(s).click()
  const launch = (name) => click('[title="Launch ' + name + '"]')
  const shot = async (n) => {
    await p.waitForTimeout(300)
    await p.screenshot({ path: 'work/' + n + '.jpg', quality: 93 })
  }
  await p.clock.install()
  await p.goto('http://localhost:5173/?scenario=night1_ransomware')
  await click('.boot .skip')
  await click('.monitor .skip')
  await click('.call button')
  await click('.login .primary')
  await el('.missionbar').waitFor()
  const jump = async (secs) => {
    await p.clock.fastForward(secs * 1000)
    await p.waitForTimeout(550)
  }
  const command = async (line) => {
    await el('.prompt input').fill(line)
    await p.keyboard.press('Enter')
    await p.waitForTimeout(160)
  }
  const retry = async () => {
    await click('.endButtons .primary')
    await el('.missionbar').waitFor()
  }
  const expect = async (sel, str) => {
    const text = await el(sel).innerText()
    if (!text.toLowerCase().includes(str.toLowerCase())) {
      console.log(text)
      throw Error(str)
    }
  }
  await p.locator('button.event').filter({ hasText: 'failed SSH' }).first().click()
  await click('.drawer .choice:nth-last-child(2)')
  await click('.drawer .toolbar button')
  await jump(46)
  await click('.chat .filters button:nth-child(2)')
  await click('.responses button:nth-child(2)')
  await launch('SEC-Term')
  for (const cmd of [
    'ssh ws-hr-04',
    'ps aux',
    'sha256sum /tmp/svchost_upd.bin',
    'kill -9 4128',
    'iptables -A INPUT -s 185.220.101.47 -j DROP',
  ])
    await command(cmd)
  await expect('.console', '9ed5707')
  console.log(await el('.console').innerText())
  await launch('HashScan')
  await click('.lab form button')
  await expect('.lab', 'KronosLock.v3')
  await click('.lab .choice')
  await click('.lab .light')
  await p.waitForTimeout(5350)
  await expect('.lab', 'malicious behavior detected')
  await jump(106)
  await shot('breach')
  await click('.lock')
  await launch('SIEM Sentinel')
  for (const name of ['pg_backup_cron', 'icu-vitals-sync']) {
    await p.locator('button.event').filter({ hasText: name }).first().click()
    await click('.drawer .choice:last-child')
    await click('.drawer .toolbar button')
  }
  await jump(92)
  await launch('NetMap 3D')
  await shot('encryption')
  await click('.telemetry .bad')
  await click('.telemetry .light')
  await command('ps aux')
  await expect('.console', 'kl-stage2')
  await command('kill -9 6632')
  await expect('.missionbar', '7/7')

  await click('.bonus')
  await click('.operation button')
  await p.waitForTimeout(2200)
  await click('.operation button')
  await el('.captureTools input').fill('protocol:C2-BEACON port:9443')
  await p.getByText('Escrow exchange').first().click()
  await click('.packetDetail .chip')
  await launch('StrikeSuite')
  await click('.operation button')
  await p.waitForTimeout(3600)
  await click('.operation button')
  await p.waitForTimeout(2250)
  await expect('.bonus', 'secured')
  await jump(47)
  await shot('clue')
  await jump(115)
  await el('.debrief').waitFor()
  await expect('.debrief', 'counter-strike victory')
  await expect('.debrief', '2 / 2')
  await shot('srank')
  console.log('victory OK', await el('.debrief').innerText())
  await p.reload()
  await click('.boot .skip')
  await click('.monitor .skip')
  await click('.call button')
  await expect('.identity', '490 CR')
  await expect('.identity', 'N2 UNLOCKED')
  assert.equal(errors.length, 0)
} catch (e) {
  console.log(e)
  process.exitCode = 1
} finally {
  await browser.close()
}
