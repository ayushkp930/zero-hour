import { mkdirSync } from 'node:fs'
mkdirSync('work', { recursive: true })
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: [] })
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  const errors = []
  p.on('pageerror', (e) => {
    console.log(e)
    errors.push(e)
  })
  p.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) console.log(m.text())
  })
  p.setDefaultTimeout(8000)
  const el = (s) => p.locator(s).first()
  const click = (s) => el(s).click()
  const launch = (name) => click('[title="Launch ' + name + '"]')
  const shot = async (n) => {
    await p.waitForTimeout(500)
    await p.screenshot({ path: 'work/' + n + '.jpg', quality: 92 })
  }
  await p.addInitScript(() => {
    window.frames3d = 0
    const R = WebGL2RenderingContext.prototype,
      original = R.clear
    R.clear = function (...args) {
      if (this.canvas.getAttribute('aria-label') === 'Facility topology') window.frames3d++
      return original.apply(this, args)
    }
  })
  await p.goto('http://localhost:5173')
  await click('.boot .skip')
  await click('.monitor .skip')
  await click('.call button')
  await click('.login .primary')
  await el('.siem').waitFor()
  await launch('SEC-Term')
  await launch('NetMap 3D')
  await el('.mapstage').waitFor()
  await shot('map')
  console.log(
    await p.evaluate(() => {
      const c = document.querySelector('.mapstage canvas'),
        gl = c.getContext('webgl2'),
        ext = gl.getExtension('WEBGL_debug_renderer_info')
      return { renderer: gl.getParameter(ext.UNMASKED_RENDERER_WEBGL), frames: window.frames3d }
    }),
  )
  const bounds = await el('.mapstage').boundingBox()
  const x = bounds.x + bounds.width * 0.41,
    y = bounds.y + bounds.height * 0.41
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x + 65, y + 10, { steps: 8 })
  await p.mouse.up()
  await p.mouse.wheel(0, -80)
  await click('.resetMap')
  await p.waitForTimeout(1400)
  for (const width of [1366, 1920]) {
    await p.setViewportSize({ width, height: width === 1366 ? 768 : 1080 })
    await p.waitForTimeout(1300)
    const fps = await p.evaluate(async () => {
      const canvas = document.querySelector('.mapstage canvas')
      const r = canvas.getBoundingClientRect()
      const start = performance.now(),
        base = window.frames3d
      const times = []
      return new Promise((resolve) => {
        let last = start
        function sample() {
          const now = performance.now()
          times.push(now - last)
          last = now
          if (now - start >= 8000) {
            times.sort((a, b) => a - b)
            resolve({
              fps: ((window.frames3d - base) * 1000) / (now - start),
              p95: times[Math.floor(times.length * 0.95)],
            })
            return
          }
          if (times.length % 30 === 0)
            canvas.dispatchEvent(
              new WheelEvent('wheel', {
                deltaY: times.length % 60 === 0 ? 45 : -45,
                clientX: r.x + 200,
                clientY: r.y + 200,
                cancelable: true,
              }),
            )
          requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
      })
    })
    console.log(width, fps)
  }
  assert.equal(errors.length, 0)
} finally {
  await browser.close()
}
