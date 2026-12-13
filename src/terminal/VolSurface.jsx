import { memo, useCallback, useEffect, useRef, useState } from 'react'

// The readout owns its own state, so probe updates (about 11 per second) re-render only this panel.
const Probe = memo(function Probe({ register }) {
  const [probe, setProbe] = useState(null)
  useEffect(() => register(setProbe), [register])
  return <div className={`probe ${probe ? 'is-on' : ''}`} aria-hidden="true">
    <div className="probe-head"><span className="probe-dot" />{probe?.live ? 'Probe' : 'Scanning'}<span className="probe-note">model surface</span></div>
    <dl>
      <div><dt>Strike</dt><dd>{probe ? `${probe.strike}%` : '-'}</dd></div>
      <div><dt>Expiry</dt><dd>{probe ? `${probe.days}d` : '-'}</dd></div>
      <div><dt>Implied vol</dt><dd className="probe-iv">{probe ? `${probe.iv.toFixed(1)}%` : '-'}</dd></div>
    </dl>
  </div>
})

export default function VolSurface() {
  const host = useRef(null)
  const setProbe = useRef(() => {})
  const [active, setActive] = useState(false)
  const register = useCallback((setter) => { setProbe.current = setter }, [])
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return
    let disposed = false
    let cleanup
    let idle
    const start = () => {
      import('./volRenderer').then(({ mountSurface }) => {
        if (disposed || !host.current) return
        cleanup = mountSurface(host.current, { onReady: () => setActive(true), onLost: () => setActive(false), onProbe: (value) => setProbe.current(value) })
      }).catch(() => setActive(false))
    }
    const timer = setTimeout(() => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 900 }) : setTimeout(start, 200)
    }, 350)
    return () => {
      disposed = true
      clearTimeout(timer)
      if (window.cancelIdleCallback && idle) window.cancelIdleCallback(idle)
      cleanup?.()
    }
  }, [])
  return <>
    <div className="surface-layer" aria-hidden="true">
      <img className={`surface-static ${active ? 'is-hidden' : ''}`} src="/surface.svg" width="1600" height="900" alt="" fetchPriority="low" />
      <div className={`surface-canvas ${active ? 'is-live' : ''}`} ref={host} />
    </div>
    <Probe register={register} />
  </>
}
