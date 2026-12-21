import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('work', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const p = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  permissions: ['clipboard-read', 'clipboard-write'],
})
const events = []
p.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) {
    events.push(m.text())
    console.log(m.text())
  }
})
p.on('pageerror', (e) => {
  events.push(e.message)
  console.log(e.message)
})
const c = await p.context().newCDPSession(p)
const nodes = new Set(),
  contexts = new Set()
c.on('WebAudio.contextCreated', ({ context }) => {
  if (context.contextType === 'realtime') contexts.add(context.contextId)
})
c.on('WebAudio.audioNodeCreated', ({ node }) => nodes.add(node.nodeId))
c.on('WebAudio.audioNodeWillBeDestroyed', ({ nodeId }) => nodes.delete(nodeId))
await c.send('WebAudio.enable')
await p.addInitScript(() => {
  window.mapFrames = 0
  const gl = WebGL2RenderingContext.prototype,
    clear = gl.clear
  gl.clear = function (...args) {
    if (this.canvas.getAttribute('aria-label') === 'Facility topology') window.mapFrames++
    return clear.apply(this, args)
  }
})
const shot = (name) => p.screenshot({ path: 'work/' + name + '.jpg', quality: 91 })
const el = (s) => p.locator(s).first(),
  click = (s) => el(s).click(),
  key = (s) => p.keyboard.press(s)
const wait = (t) => p.waitForTimeout(t)
p.setDefaultTimeout(9500)
try {
  await p.goto(process.env.TEST_URL || 'http://localhost:5173/')
  await el('.boot').waitFor()
  await key('a')
  await el('.monitor').waitFor()
  await el('.call').waitFor({ timeout: 14000 })
  await el('.login').waitFor({ timeout: 16000 })
  await wait(850)
  await shot('menu-final')
  await click('.login .action:last-child')
  await shot('settings-final')
  await key('Escape')
  await click('.guideChoice input')
  await click('.login .primary')
  await wait(600)
  await shot('lesson')
  await click('.drill button')
  await el('output').filter({ hasText: 'Copied' }).waitFor()
  for (const i of [1, 2, 3]) {
    await click('.lesson .primary')
    await click('.drill button')
  }
  await click('.lesson .primary')
  await el('.missionbar').waitFor()
  await click('.brief')
  await key('Escape')
  assert.equal(await p.locator('.briefing').count(), 0)
  for (const [i, name] of ['sentinel', 'terminal', 'sandbox', 'comms', 'netmap', 'intel'].entries()) {
    await key('Alt+' + (i + 1))
    await el('.frame.front.' + name).waitFor()
  }
  await key('Alt+2')
  await el('.prompt input').fill('netstat -tunap')
  await key('Enter')
  await wait(350)
  await key('Control+l')
  assert.equal(await p.locator('.console pre').count(), 0)
  await click('[title=Settings]')
  await key('Escape')
  await el('.options').waitFor({ state: 'hidden' })
  const samples = []
  for (let i = 0; i < 10; i++) {
    await key('Alt+5')
    await el('.mapstage').waitFor()
    await wait(420)
    await click('.frame.netmap [title=Minimize]')
    await wait(200)
    const f = await p.evaluate(() => window.mapFrames)
    await wait(250)
    assert.equal(f, await p.evaluate(() => window.mapFrames))
    await key('Alt+5')
    await click('.frame.netmap [title=Close]')
    await el('.mapstage').waitFor({ state: 'detached' })
    await wait(330)
    await c.send('HeapProfiler.collectGarbage')
    const mem = await c.send('Runtime.getHeapUsage')
    samples.push({
      mb: Math.round(mem.usedSize / 1e5) / 10,
      canvases: await p.locator('canvas').count(),
      nodes: nodes.size,
      contexts: contexts.size,
    })
  }
  await wait(5000)
  await c.send('HeapProfiler.collectGarbage')
  await wait(500)
  console.table(samples)
  console.log('Audio nodes after idle', nodes.size)
  assert.equal(new Set(samples.map((s) => s.canvases)).size, 1)
  assert(samples.at(-1).mb < samples[1].mb + 4)
  assert(nodes.size < Math.max(samples[0].nodes, samples[1].nodes) + 15)
  assert.equal(contexts.size, 1)
  await click('[title="Sign out"]')
  await click('.options .bad')
  await p.reload()
  await click('.boot .skip')
  await click('.monitor .skip')
  await click('.call button')
  assert(await el('.guideChoice input').isChecked())
  assert.deepEqual(events, [])
  console.log('POLISH PASS')
} catch (e) {
  await shot('audit-error')
  throw e
} finally {
  await browser.close()
}
