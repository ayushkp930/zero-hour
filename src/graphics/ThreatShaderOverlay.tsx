import { useEffect, useRef } from 'react'
import * as T from 'three'
import { useGameStore } from '../stores/useGameStore'
import { planet, traffic } from './earth'

const fragmentShader = `
 uniform sampler2D frame;
 uniform float time,threat,glitch,crt;
 varying vec2 v;
 float random(float y){return fract(sin(y*711.4)*8734.3);}
 void main(){
  float seed=floor(v.y*37.)+floor(time*22.);
  float tear=(random(seed)-.5)*step(.66,random(seed+13.))*glitch;
  vec2 uv=v+vec2(.34*tear,0.);
  vec3 c=texture2D(frame,uv).rgb;
  if(glitch>.001){
   c.r=texture2D(frame,uv+vec2(glitch*.016,0.)).r;
   c.b=texture2D(frame,uv-vec2(glitch*.016,0.)).b;
   c+=abs(tear)*.45;
  }
  float edge=smoothstep(.34,.73,length(v-.5));
  float alarm=threat*threat*edge*(.38+.21*sin(time*(2.+threat*4.)));
  float line=crt*.065*(.5+.5*cos(gl_FragCoord.y*2.094));
  gl_FragColor=vec4(c*(1.-line)+alarm*vec3(1.,.025,.08),max(max(c.r,max(c.g,c.b)),line+alarm));
 }`
export function ThreatShaderOverlay() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const context = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true })
    if (!context) {
      canvas.classList.add('unsupported')
      return
    }
    const renderer = new T.WebGLRenderer({ canvas, context, alpha: true })
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20000)
    camera.position.z = 10000
    const { earth, map } = planet(),
      fx = traffic(earth)
    const pivot = new T.Group()
    pivot.rotation.z = -0.18
    pivot.rotation.x = 0.39
    pivot.add(earth)
    scene.add(pivot)
    const target = new T.WebGLRenderTarget(1, 1)
    const post = new T.Scene(),
      screen = new T.Camera()
    const uniforms = {
      frame: { value: target.texture },
      time: { value: 0 },
      threat: { value: 0 },
      glitch: { value: 0 },
      crt: { value: 1 },
    }
    const quad = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms,
        vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader,
        depthTest: false,
        depthWrite: false,
      }),
    )
    quad.frustumCulled = false
    post.add(quad)
    let width = 0,
      height = 0
    let desktop = false,
      lastThreat = -1
    function resize() {
      desktop = useGameStore.getState().scene === 'DESKTOP'
      lastThreat = -1
      width = innerWidth
      height = innerHeight
      renderer.setPixelRatio(
        desktop
          ? 0.25
          : Math.min(window.devicePixelRatio, useGameStore.getState().quality === 'Low' ? 0.8 : 1.5),
      )
      renderer.setSize(width, height, false)
      target.setSize(canvas.width, canvas.height)
      Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 })
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)
    const wake = () => {
      if (!id && !document.hidden) id = requestAnimationFrame(draw)
    }
    const unsub = useGameStore.subscribe((s, p) => {
      if (s.quality !== p.quality) resize()
      if (
        s.scene !== p.scene ||
        s.threatLevel !== p.threatLevel ||
        s.glitchIntensity !== p.glitchIntensity ||
        s.quality !== p.quality
      )
        wake()
    })
    let last = performance.now(),
      angle = -2.62,
      blend = 0,
      id = 0,
      t = 0
    function draw(now: number) {
      id = 0
      if (document.hidden) return
      const s = useGameStore.getState(),
        dt = Math.min((now - last) / 1000, 0.1)
      const visible = s.scene !== 'BIOS_BOOT' && s.scene !== 'DESKTOP'
      if (desktop !== (s.scene === 'DESKTOP')) resize()
      // The desktop has its own crisp CRT layer. Cache its low-frequency vignette and pulse it in CSS.
      if (desktop && lastThreat === s.threatLevel && !s.glitchIntensity && !uniforms.glitch.value) return
      if (!desktop || s.glitchIntensity) wake()
      if (!desktop && !visible && dt < 0.05) return
      lastThreat = s.threatLevel
      last = now
      t += dt
      const menu = s.scene === 'OS_LOGIN'
      blend += ((menu ? 1 : 0) - blend) * (1 - Math.exp(-dt * 4))
      if (visible) {
        angle -= dt * (menu ? 0.028 : s.scene === 'INTRO_GLOBE' ? 0.128 : 0.018)
        if (menu) angle += (-2.54 - angle) * dt * 1.35
        earth.rotation.y = angle + (menu ? 0.22 * Math.sin(t * 0.17) : 0)
        fx.update(t)
        pivot.position.x = width * 0.21 * blend
        pivot.scale.setScalar(Math.min(width * (0.34 - 0.096 * blend), height * 0.358))
      }
      scene.visible = visible
      uniforms.time.value = desktop && !s.glitchIntensity ? 0.28 : t
      uniforms.threat.value = s.threatLevel / 100
      uniforms.glitch.value = s.glitchIntensity
      uniforms.crt.value = desktop ? 0 : +s.scanlines
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(post, screen)
    }
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('resize', wake)
    wake()
    return () => {
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('resize', wake)
      unsub()
      cancelAnimationFrame(id)
      window.removeEventListener('resize', resize)
      for (const root of [scene, post])
        root.traverse((obj) => {
          if (obj instanceof T.Sprite) obj.material.dispose()
          if (obj instanceof T.Mesh || obj instanceof T.Line) {
            obj.geometry.dispose()
            obj.material.dispose()
          }
        })
      map.dispose()
      fx.glow.dispose()
      target.dispose()
      renderer.dispose()
      if (!canvas.isConnected) renderer.forceContextLoss()
    }
  }, [])
  return <canvas className="pointer-events-none fixed inset-0 h-full w-full" ref={ref} aria-hidden />
}
