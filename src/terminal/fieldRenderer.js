import { BoxGeometry, Color, InstancedMesh, Object3D, PerspectiveCamera, Scene, ShaderMaterial, Vector2, WebGLRenderer, InstancedBufferAttribute } from 'three'

// An order-book terrain: a grid of thin bars whose heights drift and ripple toward the pointer.
const COLS = 46
const ROWS = 18

const vertexShader = `
attribute float aHeat;
varying float vHeat;
varying float vY;
varying float vDepth;
void main() {
  vHeat = aHeat;
  vY = position.y + 0.5;
  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`
const fragmentShader = `
uniform vec3 uLow;
uniform vec3 uHigh;
varying float vHeat;
varying float vY;
varying float vDepth;
void main() {
  vec3 tint = mix(uLow, uHigh, smoothstep(0.15, 0.9, vHeat));
  float shade = 0.18 + 0.82 * pow(vY, 2.2);
  float fog = clamp(1.4 - vDepth * 0.055, 0.0, 1.0);
  gl_FragColor = vec4(tint * shade * fog, 1.0);
}
`

export function mountField(host) {
  const canvas = document.createElement('canvas')
  let renderer
  try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' }) } catch { return () => {} }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0x000000, 0)
  host.appendChild(canvas)
  const css = getComputedStyle(document.documentElement)
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  const geometry = new BoxGeometry(0.16, 1, 0.16)
  const material = new ShaderMaterial({
    vertexShader, fragmentShader,
    uniforms: { uLow: { value: new Color(css.getPropertyValue('--line-2').trim() || '#2E2E2E') }, uHigh: { value: new Color(css.getPropertyValue('--accent').trim() || '#3D63FF') } },
  })
  const count = COLS * ROWS
  const mesh = new InstancedMesh(geometry, material, count)
  const heat = new Float32Array(count)
  const heatAttribute = new InstancedBufferAttribute(heat, 1)
  geometry.setAttribute('aHeat', heatAttribute)
  scene.add(mesh)
  const dummy = new Object3D()
  const pointer = new Vector2(0.75, 0.5)
  const target = new Vector2(0.75, 0.5)

  const resize = () => {
    const width = host.clientWidth || 800
    const height = host.clientHeight || 400
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()
  camera.position.set(0, 6.5, 13)
  camera.lookAt(0, 0, 0)

  const start = performance.now()
  const render = (now) => {
    const t = (now - start) / 1000
    pointer.lerp(target, 0.06)
    let i = 0
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const u = c / (COLS - 1), v = r / (ROWS - 1)
        const wave = 0.5 + 0.25 * Math.sin(u * 7 + t * 0.6) * Math.cos(v * 5 - t * 0.4) + 0.15 * Math.sin((u + v) * 11 - t * 0.9)
        const d = Math.hypot(u - pointer.x, (v - pointer.y) * 0.5)
        const ripple = Math.exp(-d * 9) * (0.9 + 0.3 * Math.sin(d * 40 - t * 5))
        const h = Math.max(0.05, wave * 1.4 + ripple * 2.4)
        dummy.position.set((u - 0.5) * 15, h / 2, (v - 0.5) * 6)
        dummy.scale.set(1, h, 1)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        heat[i] = Math.min(1, h / 3)
        i++
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    heatAttribute.needsUpdate = true
    renderer.render(scene, camera)
  }

  let visible = false, hidden = document.hidden, running = false, raf = 0, last = 0
  const tick = (now) => {
    if (!running) return
    if (now - last >= 1000 / 40) { last = now; render(now) }
    raf = requestAnimationFrame(tick)
  }
  const refresh = () => {
    const shouldRun = visible && !hidden
    if (shouldRun && !running) { running = true; raf = requestAnimationFrame(tick) }
    if (!shouldRun && running) { running = false; cancelAnimationFrame(raf) }
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh() })
  observer.observe(host)
  const onMove = (event) => {
    const rect = host.getBoundingClientRect()
    target.set((event.clientX - rect.left) / rect.width, Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)))
  }
  const onVisibility = () => { hidden = document.hidden; refresh() }
  const section = host.closest('section') || host
  if (matchMedia('(pointer:fine)').matches) section.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('resize', resize)
  render(performance.now())
  return () => {
    running = false
    cancelAnimationFrame(raf)
    observer.disconnect()
    section.removeEventListener('pointermove', onMove)
    document.removeEventListener('visibilitychange', onVisibility)
    window.removeEventListener('resize', resize)
    geometry.dispose(); material.dispose(); mesh.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove()
  }
}
