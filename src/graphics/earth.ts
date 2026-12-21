import { useGameStore } from '../stores/useGameStore'
import { palette } from './palette'
import * as T from 'three'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import data from 'world-atlas/land-50m.json'

function geography() {
  const canvas = document.createElement('canvas')
  canvas.width = 4096
  canvas.height = 2048
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 4096, 2048)
  const topo = data as unknown as Topology<{ land: GeometryCollection }>
  const land = feature(topo, topo.objects.land)
  ctx.beginPath()
  for (const { geometry: g } of land.features) {
    const polygons = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
    for (const poly of polygons)
      for (const ring of poly) {
        ring.forEach(([x, y], i) => {
          const u = ((x + 180) * 4096) / 360,
            v = ((90 - y) * 2048) / 180
          if (i) ctx.lineTo(u, v)
          else ctx.moveTo(u, v)
        })
        ctx.closePath()
      }
  }
  ctx.fillStyle = '#f00'
  ctx.fill('evenodd')
  ctx.strokeStyle = '#ff0'
  ctx.lineWidth = 2
  ctx.stroke()
  const map = new T.CanvasTexture(canvas)
  map.wrapS = T.RepeatWrapping
  return map
}
const vertexShader = `
 varying vec2 v; varying vec3 n;
 void main(){v=uv;n=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`
export function planet() {
  const map = geography()
  const earth = new T.Mesh(
    new T.SphereGeometry(1, 112, 80),
    new T.ShaderMaterial({
      uniforms: {
        ocean: { value: new T.Color() },
        violet: { value: new T.Color() },
        bloom: { value: 1 },
        land: { value: map },
      },
      vertexShader,
      fragmentShader: `
  uniform sampler2D land; uniform vec3 ocean,violet;uniform float bloom;
  varying vec2 v; varying vec3 n;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54);}
  void main(){
   vec2 mask=texture2D(land,v).rg;
   vec2 p=v*vec2(640.,320.);
   float grain=hash(floor(p));
   float dots=1.-smoothstep(.12,.43,length(fract(p)-.5));
   vec2 q=v*vec2(36.,18.);
   vec2 grid=abs(fract(q-.5)-.5)/max(fwidth(q),vec2(.0001));
   float lines=1.-smoothstep(.0,1.,min(grid.x,grid.y));
   float rim=1.-max(0.,normalize(n).z);
   vec3 cyan=mix(ocean,violet,smoothstep(-.5,1.2,n.x-.38*n.y)*.82);
   float light=.76+.23*n.y-.21*n.x;
   vec3 c=vec3(.01,.014,.046)+cyan*(.075*lines+.018*dots)+violet*.045;
   c+=cyan*light*(mask.r*(.095+dots*(.27+.78*grain))+.51*mask.g);
   c+=cyan*(.25*pow(rim,3.)+.82*pow(rim,9.))*(.65+bloom*.65);c+=violet*.16*pow(rim,2.);
   gl_FragColor=vec4(c,1.);
  }`,
    }),
  )
  return { earth, map }
}
export function point(lon: number, lat: number, r = 1.008) {
  return new T.Vector3().setFromSphericalCoords(r, ((90 - lat) * Math.PI) / 180, ((lon + 90) * Math.PI) / 180)
}
const cities = [
  [0, 51],
  [37, 56],
  [55, 25],
  [103, 1],
  [77, 29],
  [139, 36],
  [116, 40],
  [18, -34],
  [-74, 41],
  [-122, 38],
  [-46, -23],
  [31, 30],
  [13, 52],
  [151, -34],
  [100, 14],
  [28, -26],
  [72, 19],
  [2, 49],
  [121, 25],
  [126, 37],
  [36, -1],
  [-3, 40],
  [29, 41],
  [-99, 19],
  [80, 7],
  [10, 60],
  [114, 22],
]
export function traffic(earth: ReturnType<typeof planet>['earth']) {
  const rings = [0, 1].map((i) => {
    const ring = new T.Mesh(
      new T.RingGeometry(1.16 + i * 0.095, 1.164 + i * 0.095, 164, 1, 0, 4.9),
      new T.MeshBasicMaterial({
        transparent: true,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    ring.rotation.x = i ? 1.18 : 1.31
    ring.rotation.y = i ? -0.46 : 0.59
    earth.add(ring)
    return ring
  })
  const lights: T.Sprite[] = []
  const beams: T.LineBasicMaterial[] = []
  const traces: T.MeshBasicMaterial[] = []
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d')!
  const fade = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  for (const [i, a] of [1, 1, 0.4, 0.16, 0.08, 0.04, 0.02, 0].entries())
    fade.addColorStop(i / 7, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 96, 96)
  const glow = new T.CanvasTexture(canvas)
  const locations = cities.map(([x, y]) => point(x, y))
  function beacon(p: T.Vector3, red: boolean, size: number) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        color: red ? 0xff1539 : 0x00faff,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    sprite.userData.hot = red
    lights.push(sprite)
    sprite.position.copy(p)
    sprite.scale.setScalar(size)
    earth.add(sprite)
    return sprite
  }
  locations.forEach((p) => beacon(p, false, 0.092))
  const paths = [
    [0, 4],
    [1, 3],
    [14, 12],
    [5, 2],
    [7, 2],
    [11, 6],
    [8, 0],
    [9, 8],
    [10, 21],
    [13, 3],
  ]
  const animate = paths.map(([a, b], i) => {
    const start = locations[a],
      end = locations[b]
    const mid = start
      .clone()
      .add(end)
      .normalize()
      .multiplyScalar(1.23 + start.distanceTo(end) * 0.54)
    const curve = new T.QuadraticBezierCurve3(start, mid, end)
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints(curve.getPoints(80)),
      new T.LineBasicMaterial({ color: 0xff2245, transparent: true, opacity: 0.82 }),
    )
    beams.push(line.material)
    const points = Array.from({ length: 81 }, (_, j) => [
      0.58 + j / 190,
      0.1 + 0.42 * Math.sin((Math.PI * j) / 80),
      1 - j / 110,
    ]).flat()
    line.geometry.setAttribute('color', new T.Float32BufferAttribute(points, 3))
    line.material.vertexColors = true
    earth.add(line)
    const tail = new T.Mesh(
      new T.TubeGeometry(curve, 80, 0.0026, 4, false),
      new T.MeshBasicMaterial({ color: 0xff4358 }),
    )
    traces.push(tail.material)
    earth.add(tail)
    const head = beacon(start, true, 0.085),
      hit = beacon(end, true, 0.17)
    const ring = new T.Mesh(
      new T.RingGeometry(0.92, 1, 36),
      new T.MeshBasicMaterial({
        color: 0xff2045,
        transparent: true,
        side: T.DoubleSide,
      }),
    )
    ring.position.copy(end)
    ring.lookAt(end.clone().multiplyScalar(2))
    earth.add(ring)
    return (t: number) => {
      const f = (t * 0.46 + i * 0.278) % 1
      curve.getPoint(f, head.position)
      const k = Math.floor(f * 80)
      tail.geometry.setDrawRange(Math.max(0, k - 13) * 24, Math.min(k, 13) * 24)
      ring.scale.setScalar(0.02 + 0.09 * f)
      ring.material.opacity = 1 - f
      hit.scale.setScalar(0.12 + 0.2 * (1 - f) ** 4)
    }
  })
  let last = ''
  return {
    glow,
    update(t: number) {
      const { theme, quality, glow: strength } = useGameStore.getState()
      const key = theme + quality + strength
      if (key !== last) {
        last = key
        const p = palette(),
          u = earth.material.uniforms,
          b = strength * (quality === 'High' ? 1 : 0.36)
        u.ocean.value.set(p.main).convertLinearToSRGB()
        u.violet.value.set(p.second).convertLinearToSRGB()
        u.bloom.value = b
        lights.forEach((s) => {
          s.material.color.set(s.userData.hot ? p.signal : p.main)
          s.material.opacity = 0.52 + 0.48 * b
        })
        rings.forEach((r, i) => {
          r.material.color.set(i ? p.second : p.main)
          r.material.opacity = 0.12 + 0.4 * b
        })
        beams.forEach((m) => m.color.set(p.signal))
        traces.forEach((m) => m.color.set(p.signal))
      }
      rings[0].rotation.z = t * 0.18
      rings[1].rotation.z = -t * 0.12
      animate.forEach((fn) => fn(t))
    },
  }
}
