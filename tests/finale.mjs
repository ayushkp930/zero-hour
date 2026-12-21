import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
p.on('pageerror', (e) => {
  errors.push(e)
  console.log(e)
})
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
p.setDefaultTimeout(12000)
const el = (s) => p.locator(s).first()
const click = (s) => el(s).click(),
  jump = async (s) => {
    await p.clock.fastForward(s * 1000)
    await p.waitForTimeout(600)
  }
const command = async (t) => {
  await el('.prompt input').fill(t)
  await p.keyboard.press('Enter')
  await p.waitForTimeout(240)
}
const app = (i) => p.keyboard.press('Alt+' + i)
const skip = async () => {
  await click('.boot .skip')
  await click('.monitor .skip')
  await click('.call button')
}
try {
  await p.addInitScript(() => {
    if (!localStorage.getItem('aegis.profile.v1'))
      localStorage.setItem(
        'aegis.profile.v1',
        JSON.stringify({ unlockedNights: [1, 2], credits: 490, endings: ['VICTORY'] }),
      )
  })
  await p.clock.install()
  await p.goto(process.env.TEST_URL || 'http://localhost:5173/')
  await skip()
  await click('.chapterTwo')
  await el('.missionbar').waitFor()
  await jump(152)
  await el('.debrief').waitFor()
  console.log(await el('.debrief').innerText())
  await click('.endButtons .primary')
  await el('.missionbar').waitFor()
  await app(2)
  await command('ssh srv-backup-01')
  await command('cat /opt/annex.log')
  console.log(await el('.console').innerText())
  await jump(28)
  await app(1)
  await p.getByText('Unsigned archive-mirror', { exact: false }).first().click()
  await click('.drawer .choice:nth-last-child(2)')
  await click('.drawer .light')
  await el('.lab').waitFor()
  await app(2)
  await command('ssh AUTH-01')
  await command('kill -9 7221')
  await jump(75)
  await click('.lock')
  await jump(64)
  await app(5)
  await click('.telemetry .bad')
  await jump(40)
  await app(4)
  await p.getByRole('button', { name: 'Ethics' }).first().click()
  await click('.responses button:first-child')
  await el('.debrief').waitFor()
  const result = await el('.debrief').innerText()
  console.log(result)
  assert.match(result, /campaign complete/i)
  await p.reload()
  await skip()
  assert.match(await el('.identity').innerText(), /campaign complete/i)
  assert.equal(errors.length, 0)
} catch (e) {
  console.log(
    await p
      .locator('body')
      .innerText()
      .then((t) => t.slice(0, 650)),
  )
  throw e
} finally {
  await b.close()
}
