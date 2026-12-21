import { useShift } from '../stores/useShift'
import { useEffect, useRef } from 'react'
import { useGameStore } from '../stores/useGameStore'
import { useNetworkStore } from '../stores/useNetworkStore'
import { clock } from '../engine/incidents'

function corridor(ctx: CanvasRenderingContext2D) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 300)
  gradient.addColorStop(0, '#0c2a1d')
  gradient.addColorStop(0.44, '#97c69a')
  gradient.addColorStop(0.6, '#354e39')
  gradient.addColorStop(1, '#65856b')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 640, 300)
  const rect = (color: string, ...p: [number, number, number, number]) => {
    ctx.fillStyle = color
    ctx.fillRect(...p)
  }
  rect('#253d30', 275, 85, 90, 110)
  rect('#4e7255', 279, 89, 82, 106)
  rect('#1e3529', 319, 90, 2, 106)
  rect('#bbffba', 306, 79, 28, 5)
  for (let side = 0; side < 2; side++) {
    ctx.save()
    if (side) {
      ctx.translate(640, 0)
      ctx.scale(-1, 1)
    }
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 195, 640, 105)
    ctx.clip()
    for (let i = 0; i < 11; i++) {
      ctx.strokeStyle = '#142a2099'
      ctx.beginPath()
      ctx.moveTo(320, 130)
      ctx.lineTo(320 - i * 55, 300)
      ctx.stroke()
    }
    for (let i = 1; i < 8; i++) {
      const y = 187 + i * i * 3
      rect('#192e2355', 0, y, 640, 1)
    }
    ctx.restore()
    for (let i = 6; i >= 0; i--) {
      const z = 0.76 ** i,
        x = 320 - 323 * z,
        w = 79 * z,
        h = 348 * z,
        y = 130 - 169 * z
      rect('#081a12', x, y, w, h)
      rect('#547461', x, y, 3 * z, h)
      rect('#1c3728', x + 5 * z, y + 6 * z, w - 10 * z, h - 9 * z)
      for (let j = 0; j < 27; j++) {
        const top = y + (10 + 12 * j) * z
        rect('#071710', x + 9 * z, top, w - 18 * z, 10 * z)
        rect('#294334', x + 13 * z, top + 2 * z, 33 * z, 4 * z)
        for (let k = 0; k < 3; k++)
          if (Math.random() > 0.29)
            rect(k === 0 ? '#c7ffbb' : '#6ac97d', x + (52 + k * 5) * z, top + 4 * z, 2 * z, 2 * z)
      }
      ctx.fillStyle = '#11281c'
      ctx.beginPath()
      ctx.moveTo(x + w, y)
      ctx.lineTo(x + w + 12 * z, y + 17 * z)
      ctx.lineTo(x + w + 12 * z, y + h - 15 * z)
      ctx.lineTo(x + w, y + h)
      ctx.fill()
    }
    ctx.restore()
  }
  for (const y of [12, 48, 70]) {
    const w = (115 - y) * 1.12
    ctx.shadowColor = '#caffcb'
    ctx.shadowBlur = 16
    rect('#dafad7', 320 - w / 2, y, w, w * 0.09)
    ctx.shadowBlur = 0
  }
}
export function Camera() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    const backdrop = document.createElement('canvas')
    backdrop.width = 640
    backdrop.height = 300
    corridor(backdrop.getContext('2d')!)
    const noise = document.createElement('canvas')
    noise.width = 320
    noise.height = 150
    const grain = noise.getContext('2d')!,
      pixels = grain.createImageData(320, 150)
    function draw() {
      if (!ref.current?.offsetWidth) return
      const { seconds } = useGameStore.getState(),
        { cctv } = useNetworkStore.getState()
      if (cctv.server === 'offline') {
        ctx.fillStyle = '#03130e'
        ctx.fillRect(0, 0, 640, 300)
        ctx.fillStyle = '#ffb020'
        ctx.font = 'bold 17px monospace'
        ctx.fillText('CAM 03 / NETWORK ISOLATED', 180, 150)
        return
      }
      ctx.drawImage(backdrop, 0, 0)
      if (cctv.motion && !cctv.locked) {
        const { elapsed, mission } = useShift.getState()
        const timer = mission.deadlines.find((d) => d.required.includes('lock'))
        const x = timer
          ? 267 + 112 * Math.min(1, Math.max(0, (elapsed - timer.from) / (timer.to - timer.from)))
          : 320
        ctx.fillStyle = '#0b1a10'
        ctx.beginPath()
        ctx.arc(x, 135, 6, 0, 7)
        ctx.fill()
        ctx.fillRect(x - 8, 141, 16, 29)
        ctx.fillRect(x - 6, 169, 5, 24)
        ctx.fillRect(x + 2, 169, 5, 24)
        ctx.strokeStyle = '#ffbf38'
        ctx.strokeRect(x - 16, 122, 32, 78)
        ctx.fillStyle = '#ffbb39'
        ctx.fillRect(x + 8, 158, 8, 4)
        ctx.fillText('USB ?', x + 21, 158)
      }
      for (let i = 0; i < pixels.data.length; i += 4) {
        const v = Math.random() * 255
        pixels.data[i] = v
        pixels.data[i + 1] = v
        pixels.data[i + 2] = v
        pixels.data[i + 3] = 34
      }
      grain.putImageData(pixels, 0, 0)
      ctx.drawImage(noise, 0, 0, 640, 300)
      for (let i = 0; i < 300; i += 3) {
        ctx.fillStyle = '#020e0840'
        ctx.fillRect(0, i, 640, 1)
      }
      const fade = ctx.createRadialGradient(320, 150, 84, 320, 150, 355)
      fade.addColorStop(0, 'transparent')
      fade.addColorStop(1, '#010c07d0')
      ctx.fillStyle = fade
      ctx.fillRect(0, 0, 640, 300)
      ctx.font = 'bold 17px monospace'
      ctx.fillStyle = '#dcffe0'
      ctx.fillText('CAM 03   /   SERVER ROOM', 19, 28)
      ctx.fillText(clock(seconds), 535, 28)
      ctx.fillStyle = cctv.motion ? '#ffbd38' : '#a3ffb6'
      ctx.fillText(cctv.locked ? '■ SECURED' : cctv.motion ? '■ MOTION DETECTED' : '● LIVE', 19, 280)
    }
    draw()
    const timer = setInterval(draw, 125)
    return () => clearInterval(timer)
  }, [])
  return <canvas className="camera" ref={ref} width="640" height="300" aria-label="Server room CCTV" />
}
