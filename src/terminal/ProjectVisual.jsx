import { impliedVol } from './surfaceModel'

// Animated diagrams drawn per project. Deterministic per slug so server and client render the same SVG.
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const W = 480
const H = 300
const r1 = (n) => Math.round(n * 10) / 10

function Pulse({ path, dur, begin = 0, color = 'var(--accent)', size = 3 }) {
  return <circle className="pv-pulse" r={size} fill={color}><animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={path} /></circle>
}

function Graph({ seed, labels }) {
  const rand = rng(seed)
  const nodes = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + rand() * 0.6
    const radius = i === 0 ? 0 : 70 + rand() * 60
    return [r1(W / 2 + Math.cos(angle) * radius * 1.5), r1(H / 2 + Math.sin(angle) * radius * 0.8)]
  })
  const edges = nodes.slice(1).map((_, i) => [0, i + 1]).concat([[1, 3], [2, 5], [4, 6], [6, 7]])
  return <g>
    {edges.map(([a, b], i) => { const d = `M${nodes[a][0]},${nodes[a][1]} L${nodes[b][0]},${nodes[b][1]}`; return <g key={i}><path d={d} className="pv-line" />{i < 7 && <Pulse path={d} dur={2.4 + (i % 3) * 0.6} begin={i * 0.35} color={i % 2 ? 'var(--signal)' : 'var(--accent)'} />}</g> })}
    {nodes.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={i === 0 ? 18 : 7} className={i === 0 ? 'pv-hub' : 'pv-node'} />{i === 0 && <circle cx={x} cy={y} r="18" className="pv-ring"><animate attributeName="r" values="18;34;18" dur="3s" repeatCount="indefinite" /><animate attributeName="opacity" values=".7;0;.7" dur="3s" repeatCount="indefinite" /></circle>}</g>)}
    {labels && <text x={nodes[0][0]} y={nodes[0][1] + 40} className="pv-label" textAnchor="middle">{labels[1]}</text>}
  </g>
}

const wrap = (text) => { const out = ['']; for (const word of text.split(' ')) { const last = out.length - 1; if ((out[last] + ' ' + word).trim().length > 14 && out[last]) out.push(word); else out[last] = (out[last] + ' ' + word).trim() } return out.slice(0, 2) }

function Lanes({ labels }) {
  const inX = 60, coreX = 210, outX = 420
  const lanes = [80, 150, 220]
  return <g>
    <rect x={inX - 34} y={H / 2 - 18} width="68" height="36" className="pv-box" />
    <rect x={coreX - 70} y={H / 2 - 32} width="140" height="64" className="pv-box pv-box-core" />
    {labels && <text x={coreX} y={H / 2 - (wrap(labels[1]).length - 1) * 8 + 4} className="pv-label" textAnchor="middle">{wrap(labels[1]).map((line, i) => <tspan key={line} x={coreX} dy={i ? 16 : 0}>{line}</tspan>)}</text>}
    {(() => { const d = `M${inX + 34},${H / 2} L${coreX - 70},${H / 2}`; return <g><path d={d} className="pv-line" /><Pulse path={d} dur={1.6} /></g> })()}
    {lanes.map((y, i) => {
      const d = `M${coreX + 70},${H / 2} C${coreX + 120},${H / 2} ${coreX + 110},${y} ${outX - 40},${y}`
      return <g key={y}><path d={d} className="pv-line" /><rect x={outX - 40} y={y - 12} width="56" height="24" className="pv-box" /><Pulse path={d} dur={2.2} begin={0.8 + i * 0.4} color={i === 1 ? 'var(--signal)' : 'var(--accent)'} /></g>
    })}
  </g>
}

function Terrain({ seed }) {
  const offset = (seed % 100) / 25
  const rows = 14
  const cols = 34
  const project = (x, z, h) => [r1(W / 2 + x * 200 - (z - 0.5) * 70), r1(H * 0.8 - z * 130 - h * 420)]
  const lines = Array.from({ length: rows }, (_, j) => {
    const z = j / (rows - 1)
    return Array.from({ length: cols }, (_, i) => { const x = i / (cols - 1) * 2 - 1; return project(x, z, impliedVol(x, z, offset) - 0.13).join(',') }).join(' ')
  })
  const sweep = Array.from({ length: cols }, (_, i) => { const x = i / (cols - 1) * 2 - 1; return project(x, 0, impliedVol(x, 0, offset) - 0.13).join(',') }).join(' ')
  return <g>
    {lines.map((points, j) => <polyline key={j} points={points} className="pv-line" style={{ opacity: 0.35 + (1 - j / rows) * 0.55 }} />)}
    <polyline points={sweep} className="pv-sweep"><animateTransform attributeName="transform" type="translate" values="0,0; -70,-130; 0,0" dur="7s" repeatCount="indefinite" /></polyline>
  </g>
}

function Interface({ seed }) {
  const rand = rng(seed)
  const bars = Array.from({ length: 7 }, () => 20 + rand() * 70)
  const cursor = 'M330,90 L250,160 L380,210 L300,240 Z'
  return <g>
    <rect x="60" y="40" width="360" height="220" className="pv-box" />
    <path d="M60,64 H420" className="pv-line" />
    {[74, 86, 98].map((x) => <circle key={x} cx={x} cy="52" r="3" className="pv-node" />)}
    <rect x="76" y="80" width="90" height="164" className="pv-box pv-box-soft" />
    {[96, 116, 136, 156].map((y, i) => <rect key={y} x="86" y={y} width={i === 0 ? 60 : 48} height="6" className={i === 0 ? 'pv-fill-amber' : 'pv-fill'} />)}
    <rect x="182" y="80" width="222" height="70" className="pv-box pv-box-soft" />
    {bars.map((h, i) => <rect key={i} x={196 + i * 29} y={140 - h * 0.7} width="16" height={h * 0.7} className={i === 4 ? 'pv-fill-amber' : 'pv-fill'}><animate attributeName="height" values={`${h * 0.7};${h * 0.4};${h * 0.7}`} dur={`${3 + i * 0.3}s`} repeatCount="indefinite" /><animate attributeName="y" values={`${140 - h * 0.7};${140 - h * 0.4};${140 - h * 0.7}`} dur={`${3 + i * 0.3}s`} repeatCount="indefinite" /></rect>)}
    <rect x="182" y="164" width="104" height="80" className="pv-box pv-box-soft" />
    <rect x="300" y="164" width="104" height="80" className="pv-box pv-box-soft" />
    <path className="pv-cursor" d="M0,0 L0,14 L4,10 L8,17 L10,16 L6,9 L11,9 Z"><animateMotion dur="8s" repeatCount="indefinite" path={cursor} /></path>
  </g>
}

export default function ProjectVisual({ project, size = 'card' }) {
  const seed = hash(project.slug)
  const labels = project.pipeline
  const body = project.domain === 'ai' ? <Graph seed={seed} labels={size === 'hero' ? labels : null} />
    : project.domain === 'systems' ? <Lanes labels={labels} />
      : project.domain === 'quant' ? <Terrain seed={seed} />
        : <Interface seed={seed} />
  return <svg className={`project-visual pv-${project.domain} pv-${size}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <defs><pattern id={`dots-${seed}`} width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" className="pv-dot" /></pattern></defs>
    <rect width={W} height={H} fill={`url(#dots-${seed})`} />
    {body}
  </svg>
}
