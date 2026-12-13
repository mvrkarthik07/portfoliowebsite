import { useEffect, useRef, useState } from 'react'

const fmt = (value, digits = 1) => value.toFixed(digits)

export default function VolSurface() {
  const host = useRef(null)
  const [active, setActive] = useState(false)
  const [probe, setProbe] = useState(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return
    let disposed = false
    let cleanup
    let idle
    const start = () => {
      import('./volRenderer').then(({ mountSurface }) => {
        if (disposed || !host.current) return
        cleanup = mountSurface(host.current, { onReady: () => setActive(true), onLost: () => setActive(false), onProbe: setProbe })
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
      <img className={`surface-static ${active ? 'is-hidden' : ''}`} src="/surface.svg" width="1600" height="900" alt="" />
      <div className={`surface-canvas ${active ? 'is-live' : ''}`} ref={host} />
    </div>
    <div className={`probe ${probe ? 'is-on' : ''}`} aria-hidden="true">
      <div className="probe-head"><span className="probe-dot" />{probe?.live ? 'Probe' : 'Scanning'}<span className="probe-note">model surface</span></div>
      <dl>
        <div><dt>Strike</dt><dd>{probe ? `${probe.strike}%` : '—'}</dd></div>
        <div><dt>Expiry</dt><dd>{probe ? `${probe.days}d` : '—'}</dd></div>
        <div><dt>Implied vol</dt><dd className="probe-iv">{probe ? `${fmt(probe.iv)}%` : '—'}</dd></div>
      </dl>
    </div>
  </>
}
