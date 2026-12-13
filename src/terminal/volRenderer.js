import {
  AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, Line, LineBasicMaterial, Mesh,
  PerspectiveCamera, PlaneGeometry, Points, Raycaster, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { GLSL_MODEL, SURFACE, impliedVol, readout } from './surfaceModel'

const vertexShader = `
${GLSL_MODEL}
uniform float uTime;
uniform float uRise;
uniform vec3 uSize;
varying vec2 vUv;
varying float vIv;
varying float vDepth;
void main() {
  vUv = uv;
  float x = uv.x * 2.0 - 1.0;
  float z = uv.y;
  float iv = impliedVol(x, z, uTime);
  vIv = iv;
  vec3 p = vec3(x * uSize.x * 0.5, (iv - 0.12) * uSize.z * uRise, (0.5 - z) * uSize.y);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`

const fragmentShader = `
uniform float uTime;
uniform float uRise;
uniform vec2 uProbe;
uniform float uProbeOn;
uniform vec3 uLow;
uniform vec3 uHigh;
varying vec2 vUv;
varying float vIv;
varying float vDepth;
float gridLine(float v, float count, float width) {
  float g = abs(fract(v * count - 0.5) - 0.5) / fwidth(v * count);
  return 1.0 - min(g / width, 1.0);
}
void main() {
  float heat = smoothstep(0.13, 0.40, vIv);
  vec3 tint = mix(uLow, uHigh, heat);
  vec3 color = tint * 0.10;
  float minor = max(gridLine(vUv.x, 40.0, 1.0), gridLine(vUv.y, 24.0, 1.0));
  float major = max(gridLine(vUv.x, 8.0, 1.4), gridLine(vUv.y, 6.0, 1.4));
  color += tint * (minor * 0.34 + major * 0.62);
  float iso = gridLine(vIv, 70.0, 1.0);
  color += uHigh * iso * 0.16 * heat;
  float sweep = exp(-pow((vUv.y - fract(uTime * 0.07)) * 26.0, 2.0));
  color += uLow * sweep * 0.55;
  float probeX = 1.0 - smoothstep(0.0, 0.004, abs(vUv.x - uProbe.x));
  float probeZ = 1.0 - smoothstep(0.0, 0.006, abs(vUv.y - uProbe.y));
  float ring = exp(-pow(distance(vUv, uProbe) * 22.0, 2.0));
  color += vec3(1.0, 0.92, 0.8) * (max(probeX, probeZ) * 0.65 + ring * 0.5) * uProbeOn;
  float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x) * smoothstep(1.0, 0.82, vUv.y) * smoothstep(0.0, 0.03, vUv.y);
  float fog = clamp(1.35 - vDepth * 0.06, 0.0, 1.0);
  float alpha = edge * fog * (0.35 + 0.65 * uRise);
  gl_FragColor = vec4(color, alpha);
}
`

const easeOut = (t) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3)

export function mountSurface(host, { onReady, onLost, onProbe }) {
  const canvas = document.createElement('canvas')
  let renderer
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  } catch { return () => {} }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.setClearColor(0x000000, 0)
  host.appendChild(canvas)

  const css = getComputedStyle(document.documentElement)
  const low = new Color(css.getPropertyValue('--cyan').trim() || '#52D6E5')
  const high = new Color(css.getPropertyValue('--amber').trim() || '#FFAA33')

  const scene = new Scene()
  const camera = new PerspectiveCamera(32, 1, 0.1, 100)
  const group = new Group()
  scene.add(group)

  const uniforms = {
    uTime: { value: 0 }, uRise: { value: 0 }, uSize: { value: new Vector3(SURFACE.width, SURFACE.depth, SURFACE.height) },
    uProbe: { value: new Vector2(0.3, 0.2) }, uProbeOn: { value: 0 }, uLow: { value: low }, uHigh: { value: high },
  }
  const geometry = new PlaneGeometry(1, 1, 200, 120)
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, side: DoubleSide, depthWrite: false, extensions: { derivatives: true } })
  group.add(new Mesh(geometry, material))

  // Probe marker: a vertical stem from the surface point.
  const stemGeometry = new BufferGeometry()
  stemGeometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(6), 3))
  const stem = new Line(stemGeometry, new LineBasicMaterial({ color: 0xfff1dc, transparent: true, opacity: 0 }))
  group.add(stem)

  // Drifting data dust above the surface.
  const dustCount = 260
  const dustSeed = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) { dustSeed[i * 3] = Math.random() * 2 - 1; dustSeed[i * 3 + 1] = Math.random(); dustSeed[i * 3 + 2] = Math.random() }
  const dustGeometry = new BufferGeometry()
  dustGeometry.setAttribute('position', new Float32BufferAttribute(new Float32Array(dustCount * 3), 3))
  const dustMaterial = new ShaderMaterial({
    uniforms: { uColor: { value: high }, uPixel: { value: renderer.getPixelRatio() } },
    vertexShader: 'uniform float uPixel; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vA = clamp(1.4 - (-mv.z) * 0.1, 0.0, 1.0); gl_PointSize = 2.2 * uPixel; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uColor, (0.5 - d) * vA); }',
    transparent: true, depthWrite: false, blending: AdditiveBlending,
  })
  const dust = new Points(dustGeometry, dustMaterial)
  group.add(dust)

  let aspect = 1
  const resize = () => {
    const width = host.clientWidth || window.innerWidth
    const height = host.clientHeight || 600
    renderer.setSize(width, height, false)
    aspect = width / height
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    group.position.set(aspect > 1.25 ? 2.75 : 0, aspect > 1.25 ? -0.3 : -0.4, 0)
  }
  resize()

  const fine = matchMedia('(pointer:fine)').matches
  const pointer = new Vector2(0, 0)
  const ndc = new Vector2(2, 2)
  let pointerActive = false
  let lastPointer = -1e9
  const raycaster = new Raycaster()
  const toLocal = new Vector3()

  const hit = () => {
    raycaster.setFromCamera(ndc, camera)
    const { origin, direction } = raycaster.ray
    let y = 0.8
    let x = 0, z = 0
    for (let i = 0; i < 5; i++) {
      if (Math.abs(direction.y) < 1e-4) return null
      const k = (y + group.position.y - origin.y) / direction.y
      if (k < 0) return null
      toLocal.copy(direction).multiplyScalar(k).add(origin).sub(group.position)
      x = toLocal.x / (SURFACE.width / 2)
      z = 0.5 - toLocal.z / SURFACE.depth
      y = (impliedVol(Math.max(-1, Math.min(1, x)), Math.max(0, Math.min(1, z)), uniforms.uTime.value) - 0.12) * SURFACE.height * uniforms.uRise.value
    }
    if (x < -0.96 || x > 0.96 || z < 0.02 || z > 0.85) return null
    return { x, z }
  }

  const start = performance.now()
  let probe = { x: 0.3, z: 0.2 }
  let probeOn = 0
  let lastEmit = 0
  let orbit = 0

  const render = (now) => {
    const t = (now - start) / 1000
    uniforms.uTime.value = t + 4
    const rise = easeOut((t - 0.15) / 1.9)
    uniforms.uRise.value = rise

    orbit += ((pointerActive ? pointer.x : 0) * 7 - orbit) * 0.04
    const azimuth = (-24 + Math.sin(t * 0.12) * 6 + orbit) * Math.PI / 180
    const wide = aspect > 1.25
    const distance = (wide ? 8.8 : 9) - rise * 1.8
    const elevation = (wide ? 3.1 : 4.4) + (1 - rise) * 1.6 + (pointerActive ? pointer.y * 0.5 : 0)
    camera.position.set(Math.sin(azimuth) * distance, elevation, Math.cos(azimuth) * distance)
    camera.lookAt(wide ? 1.2 : 0, wide ? 0.4 : -0.5, 0)
    camera.updateMatrixWorld()

    let target = null
    if (pointerActive && now - lastPointer < 2600) target = hit()
    if (!target && now - lastPointer >= 2600) {
      target = { x: Math.sin(t * 0.21) * 0.7, z: 0.32 + Math.sin(t * 0.13 + 1) * 0.26 }
    }
    if (target) {
      probe.x += (target.x - probe.x) * 0.18
      probe.z += (target.z - probe.z) * 0.18
    }
    probeOn += ((target && rise > 0.85 ? 1 : 0) - probeOn) * 0.12
    uniforms.uProbe.value.set((probe.x + 1) / 2, probe.z)
    uniforms.uProbeOn.value = probeOn

    const px = probe.x * SURFACE.width / 2
    const pz = (0.5 - probe.z) * SURFACE.depth
    const py = (impliedVol(probe.x, probe.z, uniforms.uTime.value) - 0.12) * SURFACE.height * rise
    const stemPos = stemGeometry.getAttribute('position')
    stemPos.setXYZ(0, px, py, pz)
    stemPos.setXYZ(1, px, py + 1.3, pz)
    stemPos.needsUpdate = true
    stem.material.opacity = probeOn * 0.9

    const dustPos = dustGeometry.getAttribute('position')
    for (let i = 0; i < dustCount; i++) {
      const dx = dustSeed[i * 3], dz = dustSeed[i * 3 + 1], speed = dustSeed[i * 3 + 2]
      const life = (t * (0.05 + speed * 0.08) + speed * 10) % 1
      const base = (impliedVol(dx, dz, uniforms.uTime.value) - 0.12) * SURFACE.height * rise
      dustPos.setXYZ(i, dx * SURFACE.width / 2, base + life * 2.2, (0.5 - dz) * SURFACE.depth)
    }
    dustPos.needsUpdate = true
    dustMaterial.opacity = rise

    renderer.render(scene, camera)

    if (onProbe && now - lastEmit > 90) {
      lastEmit = now
      onProbe(probeOn > 0.5 ? { ...readout(probe.x, probe.z, uniforms.uTime.value), live: pointerActive && now - lastPointer < 2600 } : null)
    }
  }

  const hero = host.closest('section') || host
  let visible = true, hidden = document.hidden, lost = false, running = false, raf = 0, last = 0
  let fps = (navigator.hardwareConcurrency || 8) <= 4 ? 30 : 60
  const frameTimes = []
  const tick = (now) => {
    if (!running) return
    if (now - last >= 1000 / fps - 1) {
      const begin = performance.now()
      last = now
      render(now)
      frameTimes.push(performance.now() - begin)
      if (frameTimes.length > 90) frameTimes.shift()
      if (frameTimes.length === 90 && frameTimes.reduce((a, b) => a + b, 0) / 90 > 14) fps = 30
    }
    raf = requestAnimationFrame(tick)
  }
  const refresh = () => {
    const fade = Math.max(0, 1 - window.scrollY / Math.max(1, hero.clientHeight * 0.85))
    host.style.opacity = String(fade)
    const shouldRun = visible && !hidden && !lost && fade > 0
    if (shouldRun && !running) { running = true; last = 0; raf = requestAnimationFrame(tick) }
    if (!shouldRun && running) { running = false; cancelAnimationFrame(raf) }
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh() })
  observer.observe(hero)
  const onVisibility = () => { hidden = document.hidden; refresh() }
  const onScroll = () => refresh()
  const onMove = (event) => {
    const rect = canvas.getBoundingClientRect()
    if (event.clientY < rect.top || event.clientY > rect.bottom) { pointerActive = false; return }
    pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1)
    ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
    pointerActive = true
    lastPointer = performance.now()
  }
  const onLeave = () => { pointerActive = false }
  const onContextLost = (event) => { event.preventDefault(); lost = true; refresh(); onLost?.() }
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('scroll', onScroll, { passive: true })
  if (fine) { window.addEventListener('pointermove', onMove, { passive: true }); document.documentElement.addEventListener('pointerleave', onLeave) }
  canvas.addEventListener('webglcontextlost', onContextLost)
  window.addEventListener('resize', resize)
  render(performance.now())
  onReady?.()
  refresh()
  return () => {
    running = false
    cancelAnimationFrame(raf)
    observer.disconnect()
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('resize', resize)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    geometry.dispose(); material.dispose(); stemGeometry.dispose(); stem.material.dispose(); dustGeometry.dispose(); dustMaterial.dispose()
    renderer.dispose(); renderer.forceContextLoss(); canvas.remove()
  }
}
