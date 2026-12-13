import { useState } from 'react'
import { ticker } from '../content/ticker'

// Recognition ticker shown under the top bar on every page.
export default function Tape() {
  const [paused, setPaused] = useState(false)
  return <div className="tape" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className={`tape-track ${paused ? 'paused' : ''}`} aria-hidden="true">{[0, 1, 2].map((n) => <div className="tape-set" key={n}>{ticker.map((item) => <span key={item}><b>{item.split(' ')[0]}</b>{item.slice(item.indexOf(' ') + 1)}<i>▲</i></span>)}</div>)}</div>
    <p className="sr-only">Recognition: {ticker.join(', ')}</p>
    <button type="button" className="tape-toggle" aria-label={paused ? 'Play ticker' : 'Pause ticker'} onClick={() => setPaused((x) => !x)}>{paused ? '▶' : '❚❚'}</button>
  </div>
}
