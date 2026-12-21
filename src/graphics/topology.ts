import { palette } from './palette'
import { useGameStore } from '../stores/useGameStore'
import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { colors, status, useNetworkStore } from '../stores/useNetworkStore'
import { useOSStore } from '../stores/useOSStore'

const positions: [number, number, number][] = [
  [0, 0, 0],
  [-3.45, 0, -2.35],
  [0, 0, -3.6],
  [3.45, 0, -2.35],
  [3.6, 0, 1.8],
  [0, 0, 3.2],
  [-3.6, 0, 1.8],
  [-1.88, 0, 3.18],
]
const edges = [
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
  [5, 0],
  [6, 0],
  [6, 3],
  [3, 5],
  [5, 4],
]
export function topology(canvas: HTMLCanvasElement, labels: HTMLElement[], select: (id: string) => void) {
  const ids = useNetworkStore.getState().map
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  let samples = 0,
    started = 0,
    scale = 1
  function quality() {
    samples = started = 0
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, useGameStore.getState().quality === 'Low' ? 0.75 : 1.5) * scale,
    )
  }
  quality()
  const qualitySub = useGameStore.subscribe((s, p) => {
    if (s.theme !== p.theme || s.glow !== p.glow || s.quality !== p.quality) sync()
    if (s.quality !== p.quality) {
      scale = 1
      quality()
      resize()
    }
  })
  const scene = new T.Scene()
  scene.fog = new T.Fog(palette().base, 14, 30)
  const camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 70)
  camera.position.set(0, 10, 10)
  const controls = new OrbitControls(camera, canvas)
  controls.enablePan = false
  controls.minZoom = 0.65
  controls.maxZoom = 2.6
  controls.minPolarAngle = 0.18
  controls.maxPolarAngle = 1.25
  controls.enableDamping = true
  controls.dampingFactor = 0.16
  controls.update()
  controls.saveState()
  const grid = new T.GridHelper(48, 60, 0x175066, 0x10303f)
  grid.position.y = -0.49
  grid.material.transparent = true
  grid.material.opacity = 0.55
  scene.add(grid)
  const base = new T.CylinderGeometry(0.54, 0.62, 0.21, 6)
  const outline = new T.EdgesGeometry(base)
  const ringShape = new T.RingGeometry(0.74, 0.772, 48, 1, 0, 5.3)
  const casing = new T.MeshBasicMaterial({ color: 0x0b2331 })
  const temp = new T.Vector3()
  const texture = document.createElement('canvas')
  texture.width = texture.height = 64
  const ctx = texture.getContext('2d')!,
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(0.41, '#ffffff55')
  gradient.addColorStop(1, '#ffffff00')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const haloMap = new T.CanvasTexture(texture)
  const nodes = ids.map((id, i) => {
    const group = new T.Group()
    group.position.set(...positions[i])
    const wire = new T.LineBasicMaterial()
    const hit = new T.Mesh(base, casing)
    for (let n = 0; n < 3; n++) {
      const plate = n === 0 ? hit : new T.Mesh(base, casing)
      plate.position.y = n * -0.19
      plate.add(new T.LineSegments(outline, wire))
      group.add(plate)
    }
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: haloMap,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    halo.scale.setScalar(2.8)
    halo.position.y = 0.18
    group.add(halo)
    const ring = new T.Mesh(
      ringShape,
      new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false }),
    )
    ring.rotation.x = -Math.PI / 2
    ring.position.y = -0.39
    group.add(ring)
    scene.add(group)
    return { group, wire, hit, ring, halo, id, label: labels[i], state: 'Healthy' as keyof typeof colors }
  })
  const packetShape = new T.SphereGeometry(0.062, 8, 6)
  function labelHover(e: Event) {
    hover = ids[labels.indexOf(e.currentTarget as HTMLElement)]
  }
  labels.forEach((label) => {
    label.addEventListener('pointerenter', labelHover)
    label.addEventListener('pointerleave', leave)
  })
  const links = (ids.length === 8 ? [...edges, [0, 7]] : edges).map(([a, b]) => {
    const from = nodes[a],
      to = nodes[b]
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints([from.group.position, to.group.position]),
      new T.LineBasicMaterial({ transparent: true }),
    )
    const beam = new T.Mesh(
      new T.TubeGeometry(new T.LineCurve3(from.group.position, to.group.position), 28, 0.026, 4, false),
      new T.MeshBasicMaterial({
        transparent: true,
        vertexColors: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    const stops = Array.from({ length: 145 }, (_, j) => [
      0.45 + (0.55 * j) / 145,
      1 - j / 210,
      0.45 + (0.55 * j) / 145,
    ]).flat()
    beam.geometry.setAttribute('color', new T.Float32BufferAttribute(stops, 3))
    scene.add(beam)
    const packet = new T.Mesh(packetShape, new T.MeshBasicMaterial())
    scene.add(line, packet)
    return { from, to, line, packet, beam }
  })
  let selected = '',
    hover = '',
    dirty = true
  function markDirty() {
    dirty = true
  }
  controls.addEventListener('change', markDirty)
  function sync() {
    const s = useNetworkStore.getState()
    selected = useOSStore.getState().selectedNode
    for (const node of nodes) {
      node.state = status(
        s,
        s.hosts.find((h) => h.id === node.id)!,
      )
      node.wire.color.set(
        node.id === 'DECOY-08'
          ? palette().signal
          : node.state === 'Healthy'
            ? palette().main
            : colors[node.state],
      )
      node.halo.material.color.copy(node.wire.color)
      node.halo.material.opacity =
        node.state === 'Isolated'
          ? 0
          : useGameStore.getState().glow * (useGameStore.getState().quality === 'Low' ? 0.2 : 0.67)
      node.ring.material.color.copy(node.wire.color)
    }
    for (const { from, to, line, packet, beam } of links) {
      const isolated = from.state === 'Isolated' || to.state === 'Isolated'
      const target = s.hosts.find((h) => h.id === to.id)!
      const lateral = from.id === ids[6] && to.id === ids[3]
      const transit = s.processes.some(
        (p) => p.host === from.id && p.malicious && p.peer.startsWith(target.ip + ':'),
      )
      line.visible = !lateral || transit
      const danger = from.state === 'Infected' && line.visible
      packet.visible = !isolated && line.visible
      packet.material.color.set(danger ? 0xff2446 : 0x5fffff)
      line.material.color.set(isolated ? 0x657380 : danger ? 0xff2046 : 0x00dbea)
      beam.visible = packet.visible
      beam.material.color.set(danger ? 0xff2a4b : to.id === 'DECOY-08' ? palette().signal : palette().main)
      line.material.color.set(isolated ? 0x657380 : danger ? 0xff2046 : palette().second)
      beam.material.opacity = 0.35 + useGameStore.getState().glow * 0.6
      line.material.opacity = isolated ? 0.25 : danger ? 0.9 : 0.45
    }
  }
  sync()
  const unNet = useNetworkStore.subscribe(sync)
  const unOS = useOSStore.subscribe((s, p) => {
    if (s.selectedNode !== p.selectedNode) sync()
  })
  const ray = new T.Raycaster(),
    cursor = new T.Vector2(),
    down = new T.Vector2()
  const hitMeshes = nodes.map((n) => n.hit)
  function pick(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    cursor.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    ray.setFromCamera(cursor, camera)
    const hit = ray.intersectObjects(hitMeshes, false)[0]
    return hit ? nodes[hitMeshes.indexOf(hit.object as (typeof hitMeshes)[number])].id : ''
  }
  function over(e: PointerEvent) {
    hover = e.buttons ? '' : pick(e)
    canvas.style.cursor = hover ? 'pointer' : 'grab'
  }
  function press(e: PointerEvent) {
    down.set(e.clientX, e.clientY)
  }
  function release(e: PointerEvent) {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return
    const id = pick(e)
    if (id) select(id)
  }
  function leave() {
    hover = ''
  }
  canvas.addEventListener('pointermove', over)
  canvas.addEventListener('pointerdown', press)
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointerleave', leave)
  let width = 0,
    height = 0,
    frame = 0,
    playing = false
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    const half = Math.max(3.65, (5.35 * height) / width)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * width) / height
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    dirty = true
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  function draw(now: number) {
    if (!playing) return
    frame = requestAnimationFrame(draw)
    if (!width || !height) return
    // Adjust only the transparent geometry layer. Labels remain native DOM.
    if (!started) started = now
    if (now - started > 1100) {
      const fps = (samples * 1000) / (now - started)
      if (fps < 54 && fps > 10 && scale > 0.6) {
        scale = Math.max(0.6, scale - 0.2)
        quality()
      }
      started = now
      samples = 0
    }
    samples++
    const moved = controls.update() || dirty
    if (moved) camera.updateMatrixWorld()
    const t = now * 0.001
    for (const n of nodes) {
      const hot = n.id === hover
      const pulse = n.state === 'Infected' ? 0.5 + 0.5 * Math.sin(t * 5) : 0
      n.ring.rotation.z = t * 0.65
      n.ring.scale.setScalar((selected === n.id ? 1.16 : 1) + pulse * 0.25 + (hot ? 0.14 : 0))
      n.ring.material.opacity = hot || selected === n.id ? 1 : 0.32 + 0.55 * pulse
      if (moved) {
        temp.copy(n.group.position).project(camera)
        n.label.style.transform =
          'translate3d(' +
          Math.round(((1 + temp.x) * width) / 2) +
          'px,' +
          Math.round(((1 - temp.y) * height) / 2) +
          'px,0)'
        n.label.style.zIndex = String(Math.round((1 - temp.z) * 100))
      }
    }
    dirty = false
    links.forEach(({ from, to, packet, beam }, i) => {
      const segment = Math.floor(((t * 0.46 + i * 0.29) % 1) * 28)
      beam.geometry.setDrawRange(Math.max(0, segment - 6) * 24, Math.min(segment, 6) * 24)
      packet.position.lerpVectors(from.group.position, to.group.position, (t * 0.46 + i * 0.29) % 1)
    })
    renderer.render(scene, camera)
  }
  return {
    reset() {
      controls.reset()
      dirty = true
    },
    play(on: boolean) {
      if (playing === on) return
      playing = on
      if (on) {
        resize()
        frame = requestAnimationFrame(draw)
      } else cancelAnimationFrame(frame)
    },
    dispose() {
      playing = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.removeEventListener('change', markDirty)
      controls.dispose()
      qualitySub()
      unNet()
      unOS()
      canvas.removeEventListener('pointermove', over)
      canvas.removeEventListener('pointerdown', press)
      canvas.removeEventListener('pointerup', release)
      canvas.removeEventListener('pointerleave', leave)
      labels.forEach((label) => {
        label.removeEventListener('pointerenter', labelHover)
        label.removeEventListener('pointerleave', leave)
      })
      const items = new Set<T.BufferGeometry | T.Material>()
      scene.traverse((obj) => {
        if (obj instanceof T.Sprite) items.add(obj.material)
        if (obj instanceof T.Mesh || obj instanceof T.Line) {
          items.add(obj.geometry)
          items.add(obj.material)
        }
      })
      items.forEach((item) => item.dispose())
      haloMap.dispose()
      scene.clear()
      // The next renderer may reuse this canvas after a decoy joins.
      context!.pixelStorei(context!.UNPACK_FLIP_Y_WEBGL, false)
      context!.pixelStorei(context!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      renderer.resetState()
      renderer.dispose()
      if (!canvas.isConnected) renderer.forceContextLoss()
    },
  }
}
