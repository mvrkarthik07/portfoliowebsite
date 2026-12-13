import { useEffect, useState } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$%#/<>+=*'

// Renders the final text on the server, then resolves it from scrambled glyphs once on load.
export default function DecodeText({ text, duration = 900, delay = 120 }) {
  const [shown, setShown] = useState(text)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let begin = 0
    const step = (now) => {
      if (!begin) begin = now + delay
      const p = Math.max(0, (now - begin) / duration)
      const settled = Math.floor(p * text.length)
      setShown(text.split('').map((char, i) => (char === ' ' || char === '\n' || i < settled ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''))
      if (p < 1) raf = requestAnimationFrame(step)
      else setShown(text)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [text, duration, delay])
  return <span className="decode"><span className="sr-only">{text}</span><span aria-hidden="true">{shown}</span></span>
}
