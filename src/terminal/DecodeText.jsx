import { useEffect, useRef } from 'react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$%#/<>+=*'

// Renders the final text on the server, then resolves it from scrambled glyphs once on load.
// Frames write to the DOM through a ref, so the animation causes no React re-renders.
export default function DecodeText({ text, duration = 900, delay = 120 }) {
  const ref = useRef(null)
  useEffect(() => {
    const node = ref.current
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let begin = 0
    const step = (now) => {
      if (!begin) begin = now + delay
      const p = Math.max(0, (now - begin) / duration)
      const settled = Math.floor(p * text.length)
      let out = ''
      for (let i = 0; i < text.length; i++) out += text[i] === ' ' || i < settled ? text[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      node.textContent = p < 1 ? out : text
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); node.textContent = text }
  }, [text, duration, delay])
  return <span className="decode"><span className="sr-only">{text}</span><span aria-hidden="true" ref={ref}>{text}</span></span>
}
