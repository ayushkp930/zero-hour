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
  await shot('night')
  await click('.brief')
  await shot('brief')
  await click('.closeBrief')
  await launch('SEC-Term')
  await command('ssh db-icu-core')
  await command('kill -9 1604')
  await el('.debrief').waitFor()
  await expect('.debrief', 'access terminated')
  console.log('fired OK')
  await retry()
  await commandAfterRetry()
  async function commandAfterRetry() {
    await launch('SEC-Term')
    await command('iptables -A INPUT -s 10.10.2.15 -j DROP')
    await expect('.debrief', 'access terminated')
    await retry()
    await jump(154)
    await click('.lock')
    await launch('SIEM Sentinel')
    await p.locator('button.event').filter({ hasText: 'pg_backup_cron' }).first().click()
    await click('.drawer .choice:nth-last-child(2)')
    await expect('.hud', '60%')
    await jump(234)
    await expect('.debrief', 'hospital lockout')
    await retry()
    console.log('ICU block + false accusation penalty OK')
  }
  await jump(205)
  await expect('.debrief', 'hospital lockout')
  await shot('loss')
  console.log('missed motion OK')
  await retry()
  await jump(154)
  await click('.lock')
  await jump(234)
  await expect('.debrief', 'hospital lockout')
  console.log('encryption failure OK')
  await retry()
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
  await jump(47)
  await shot('clue')
  await jump(115)
  await el('.debrief').waitFor()
  await expect('.debrief', 'shift survived')
  await expect('.debrief', '2 / 2')
  await shot('win')
  console.log('victory OK', await el('.debrief').innerText())
  await click('.endButtons button:last-child')
  await click('.login .action:last-child')
  await el('.preferences input[type=range]').fill('37')
  await click('.preferences input[type=checkbox]')
  await p.locator('.preferences input[type=checkbox]').nth(1).click()
  await p.locator('.preferences input[type=checkbox]').nth(2).click()
  await el('.preferences select').selectOption('Low')
  await click('.options .primary')
  await click('.login .action:nth-child(2)')
  await el('.missionbar').waitFor()
  for (let i = 0; i < 5; i++) {
    await p
      .locator('button.event')
      .filter({ hasText: /WARN|CRITICAL/ })
      .filter({ hasNotText: /Confirmed threat|False positive/ })
      .first()
      .click()
    const details = await el('.drawer').innerText()
    await click(
      details.includes('unverified') ? '.drawer .choice:nth-last-child(2)' : '.drawer .choice:last-child',
    )
    await click('.drawer .toolbar button')
    await p.waitForTimeout(4200)
  }
  await shot('endless')
  console.log(await el('.missionbar').innerText())
  await p.reload()
  await click('.boot .skip')
  await click('.monitor .skip')
  await click('.call button')
  await click('.login .action:last-child')
  assert.equal(await el('.preferences select').inputValue(), 'Low')
  assert.equal(await el('.preferences input[type=range]').inputValue(), '37')
  assert.equal(await p.locator('.preferences input:checked').count(), 1)
  await click('.options .primary')
  await click('.login .action:nth-child(2)')
  await el('.missionbar').waitFor()
  await expect('.missionbar', '50')
  assert.equal(errors.length, 0)
  console.log('ENDLESS + SETTINGS PASS')
} catch (e) {
  console.log(e)
  process.exitCode = 1
} finally {
  await browser.close()
}
