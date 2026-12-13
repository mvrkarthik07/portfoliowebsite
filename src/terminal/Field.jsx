import { useEffect, useRef } from 'react'

export default function Field() {
  const host = useRef(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData || !host.current) return
    let disposed = false
    let cleanup
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      import('./fieldRenderer').then(({ mountField }) => { if (!disposed && host.current) cleanup = mountField(host.current) }).catch(() => {})
    }, { rootMargin: '400px 0px' })
    observer.observe(host.current)
    return () => { disposed = true; observer.disconnect(); cleanup?.() }
  }, [])
  return <div className="field-layer" ref={host} aria-hidden="true" />
}
