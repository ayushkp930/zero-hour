import { mkdirSync } from 'node:fs'
mkdirSync('work', { recursive: true })
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
const errors = []
p.on('pageerror', (e) => {
  console.log(e)
  errors.push(e)
})
p.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) {
    console.log(m.text())
    if (m.type() === 'error' || m.text().includes('WebGL:')) errors.push(m.text())
  }
})
p.setDefaultTimeout(8500)
const el = (s) => p.locator(s).first(),
  click = (s) => el(s).click()
const launch = (s) => click('[title="Launch ' + s + '"]')
const shot = async (n) => {
  await p.waitForTimeout(520)
  await p.screenshot({ path: 'work/' + n + '.jpg', quality: 94 })
}
const skip = async () => {
  await click('.boot .skip')
  await click('.monitor .skip')
  await click('.call button')
  await el('.login').waitFor()
  await p.waitForTimeout(1100)
}
const cmd = async (line) => {
  await el('.prompt input').fill(line)
  await p.keyboard.press('Enter')
  await p.waitForTimeout(250)
}
const action = () => click('.operation button')
try {
  await p.goto('http://localhost:5173')
  await skip()
  await shot('prism')
  await click('.login .action:last-child')
  await click('[title="DEUS_GOLD"]')
  await shot('themes')
  await click('.options .primary')
  await shot('gold')
  await p.reload()
  await skip()
  assert.equal(await el('main').getAttribute('data-theme'), 'DEUS_GOLD')
  await click('.login .pen')
  await el('.strikeApp').waitFor()
  await action()
  await action()
  await p.waitForTimeout(2200)
  await shot('suite')
  await launch('NetMap 3D')
  await launch('SEC-Term')
  await cmd('deploy-honeypot Staging')
  await cmd('audit-access')
  await p.waitForTimeout(2300)
  await launch('NetMap 3D')
  await el('.node[aria-label=Honeypot]').waitFor()
  await shot('decoy')
  await click('[title=Settings]')
  await click('[title=CRIMSON_OVERDRIVE]')
  await el('[aria-label="Glow intensity"]').fill('65')
  await click('.options .primary')
  await shot('crimson')
  await launch('WireTrace')
  await el('.captureTools input').fill('protocol:C2-BEACON port:9443 ip:192.0.2.17')
  await p.getByText('Escrow exchange').first().click()
  await shot('wire')
  await click('.packetDetail .chip')
  await launch('SEC-Term')
  await cmd('recover-key')
  await shot('compute')
  await p.waitForTimeout(3300)
  await launch('StrikeSuite')
  await action()
  await p.waitForTimeout(2300)
  await action()
  await el('.debrief').waitFor()
  await shot('report')
  const download = p.waitForEvent('download')
  await click('.reportSheet .light')
  const file = await download
  assert(file.suggestedFilename().includes('report'))
  await click('.endButtons button:last-child')
  await click('.login .action:last-child')
  await click('[title=CYBERPUNK_PRISM]')
  await click('.options .primary')
  await click('.login .primary')
  await el('.missionbar').waitFor()
  await shot('workstation')
  for (const name of [
    'WireTrace',
    'StrikeSuite',
    'Aegis Co-Pilot',
    'DarkNet Intel',
    'HashScan',
    'SEC-Term',
    'NetMap 3D',
  ])
    await launch(name)
  for (const width of [1366, 1920]) {
    await p.setViewportSize({ width, height: width === 1366 ? 768 : 1080 })
    await p.waitForTimeout(700)
    const result = await p.evaluate(() =>
      [...document.querySelectorAll('.hud,.taskbar,.tabs,.missionbar')].map((e) => [
        e.className,
        e.scrollWidth - e.clientWidth,
      ]),
    )
    console.log(result)
    assert(result.every((a) => a[1] <= 1))
  }
  await shot('nine')
  assert.equal(errors.length, 0)
  console.log('RANGE PASS')
} catch (e) {
  await shot('error')
  throw e
} finally {
  await browser.close()
}
