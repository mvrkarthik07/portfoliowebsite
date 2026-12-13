import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { profile } from '../content/profile'
import { projects } from '../content/projects'
import archive from '../content/archive.json'
import ProjectVisual from './ProjectVisual'
import Pipeline from './Pipeline'
import { isPositive } from './status'
import { awards } from '../content/awards'

export function AboutPage() {
  const skills = [
    ['Languages', 'Python', 'C/C++', 'TypeScript/JavaScript', 'Java', 'Swift', 'SQL', 'Verilog'],
    ['Quant and AI', 'PyTorch', 'scikit-learn', 'Pandas', 'NumPy', 'Deep RL', 'Factor models', 'Backtesting', 'LLM agents', 'MCP', 'RAG', 'Knowledge graphs'],
    ['Systems', 'Linux', 'Docker', 'PostgreSQL', 'FastAPI', 'React', 'GitHub Actions', 'Cloudflare', 'OIDC/JWT'],
    ['Embedded', 'STM32 C', 'FreeRTOS', 'Verilog/FPGA'],
  ]
  return <div className="page about">
    <header className="about-hero">
      <div>
        <p className="prompt">~ $ cat profile</p>
        <h1>Karthik Manda</h1>
        <p className="case-summary">{profile.thesis}</p>
        {profile.bio.map((paragraph) => <p className="prose" key={paragraph}>{paragraph}</p>)}
      </div>
      <figure className="portrait"><img src="/Images/PP.jpg" width="420" height="420" alt="Portrait of Karthik Manda" /></figure>
    </header>
    <section className="case-section"><h2>Skills</h2><div className="skills">{skills.map(([domain, ...items]) => <div key={domain}><h3>{domain}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></div>)}</div></section>
    <section className="case-section"><h2>Education</h2><p className="prose about-degree">{profile.education}</p><ul className="tick-list">{profile.educationNotes.map((note) => <li key={note}>{note}</li>)}</ul></section>
    <section className="case-section"><h2>Recognition</h2><ul className="tick-list">{awards.map((award) => <li key={award.event}>{award.event} {award.year}: {award.result}. {award.detail}</li>)}</ul></section>
    <nav className="page-next" aria-label="More"><a href={profile.resume} target="_blank" rel="noopener noreferrer">Résumé PDF ↗</a><a href={profile.resumeTech} target="_blank" rel="noopener noreferrer">Engineering résumé ↗</a><Link to="/work">See the work →</Link></nav>
  </div>
}
const sourceSet = (variants) => variants.map(({ src, width }) => `${src} ${width}w`).join(', ')
export function ArchivePage() {
  const [selected, setSelected] = useState(-1)
  const tileRefs = useRef([])
  const closeRef = useRef(null)
  const returnFocusRef = useRef(null)
  useEffect(() => {
    if (selected < 0) {
      if (returnFocusRef.current) { const target = returnFocusRef.current; returnFocusRef.current = null; requestAnimationFrame(() => target.focus()) }
      return
    }
    closeRef.current?.focus()
    const background = [document.querySelector('.chrome'), document.querySelector('.archive-page > .page-intro'), document.querySelector('.archive-grid'), document.querySelector('.statusbar')]
    background.forEach((element) => element?.setAttribute('inert', ''))
    const handler = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); returnFocusRef.current = tileRefs.current[selected]; setSelected(-1) }
      if (event.key === 'ArrowRight') setSelected((x) => (x + 1) % archive.length)
      if (event.key === 'ArrowLeft') setSelected((x) => (x - 1 + archive.length) % archive.length)
      if (event.key === 'Tab') { const buttons = [...document.querySelectorAll('.lightbox button')]; const index = buttons.indexOf(document.activeElement); if (event.shiftKey && index === 0) { event.preventDefault(); buttons.at(-1)?.focus() } if (!event.shiftKey && index === buttons.length - 1) { event.preventDefault(); buttons[0]?.focus() } }
    }
    document.addEventListener('keydown', handler)
    return () => { document.removeEventListener('keydown', handler); background.forEach((element) => element?.removeAttribute('inert')) }
  }, [selected])
  const close = () => { returnFocusRef.current = tileRefs.current[selected]; setSelected(-1) }
  return <div className="page archive-page"><header className="page-intro"><p className="prompt">~ $ ls posters/</p><h1>Poster archive</h1><p>Poster and visual design studies.</p></header><div className="archive-grid">{archive.map((item, index) => <button className="archive-tile" type="button" key={item.title} ref={(node) => { tileRefs.current[index] = node }} onClick={() => setSelected(index)} aria-label={`View ${item.title}`}><picture><source type="image/avif" srcSet={sourceSet(item.variants.avif)} sizes="(max-width: 640px) 50vw, (max-width: 1200px) 33vw, 25vw" /><source type="image/webp" srcSet={sourceSet(item.variants.webp)} sizes="(max-width: 640px) 50vw, (max-width: 1200px) 33vw, 25vw" /><img src={item.variants.webp[0].src} width={item.variants.webp[0].width} height={item.variants.webp[0].height} alt="" loading={index < 2 ? 'eager' : 'lazy'} decoding="async" /></picture><span><strong>{item.title}</strong><small>Poster study</small></span></button>)}</div>{selected >= 0 && <div className="lightbox-backdrop" onMouseDown={close}><div className="lightbox" role="dialog" aria-modal="true" aria-label={`${archive[selected].title} poster preview`} onMouseDown={(e) => e.stopPropagation()}><button type="button" ref={closeRef} onClick={close} aria-label="Close poster preview">[ESC] CLOSE</button><picture><source type="image/avif" srcSet={sourceSet(archive[selected].variants.avif)} sizes="100vw" /><source type="image/webp" srcSet={sourceSet(archive[selected].variants.webp)} sizes="100vw" /><img src={archive[selected].variants.webp[2].src} width={archive[selected].variants.webp[2].width} height={archive[selected].variants.webp[2].height} alt={archive[selected].title} /></picture><p>{archive[selected].title}</p><div><button type="button" onClick={() => setSelected((selected - 1 + archive.length) % archive.length)} aria-label="Previous poster">← PREV</button><button type="button" onClick={() => setSelected((selected + 1) % archive.length)} aria-label="Next poster">NEXT →</button></div></div></div>}</div>
}
export function CaseStudyPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const project = projects.find((entry) => entry.slug === slug && entry.caseStudy)
  useEffect(() => { const handler = (event) => { if (event.key === 'Escape' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) navigate('/work') }; document.addEventListener('keydown', handler); return () => document.removeEventListener('keydown', handler) }, [navigate])
  if (!project) return <NotFoundPage />
  const next = projects.slice(projects.indexOf(project) + 1).find((entry) => entry.caseStudy) || projects.find((entry) => entry.caseStudy)
  const positive = isPositive(project.result)
  return <article className="page case">
    <Link className="back-link" to="/work"><kbd>Esc</kbd> All work</Link>
    <header className="case-hero">
      <div className="case-title">
        <p className="prompt">~ $ open {project.code.toLowerCase()}</p>
        <h1>{project.name}</h1>
        <p className="case-summary">{project.summary}</p>
        <div className="case-links">
          {project.source && <a className="btn btn-ghost" href={project.source} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source code, opens in new tab`}>Source code ↗</a>}
          {project.live && <a className="btn btn-primary" href={project.live} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} live site, opens in new tab`}>Open live site ↗</a>}
          {project.package && <a className="btn btn-ghost" href={project.package} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} on PyPI, opens in new tab`}>PyPI package ↗</a>}
        </div>
      </div>
      <div className="case-visual"><ProjectVisual project={project} size="hero" /></div>
      <dl className="case-facts">{[['Role', project.role], ['Period', project.period], ['Stack', project.stack], ['Status', project.result.toLowerCase()]].map(([key, value]) => <div key={key}><dt>{key}</dt><dd className={key === 'Status' && positive ? 'up' : ''}>{value}</dd></div>)}</dl>
    </header>
    {project.pipeline && <section className="case-section"><h2>How it works</h2><Pipeline steps={project.pipeline} /></section>}
    <div className="case-columns">
      <section className="case-section"><h2>Problem</h2><p>{project.problem}</p></section>
      <section className="case-section"><h2>Approach</h2><p>{project.approach}</p></section>
    </div>
    {project.decisions.length > 0 && <section className="case-section"><h2>Decisions</h2><ol className="decision-list">{project.decisions.map((decision) => <li key={decision}>{decision}</li>)}</ol></section>}
    <div className="case-columns">
      <section className="case-section"><h2>Results</h2><table className="fact-table"><tbody>{project.facts.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td className={label.toLowerCase().includes('drawdown') ? 'down' : ''}>{value}</td></tr>)}</tbody></table><p className="result-note">{project.outcome}</p></section>
      <section className="case-section"><h2>Limits</h2><ul className="tick-list tick-list-warn">{project.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul></section>
    </div>
    <nav className="page-next" aria-label="Case study navigation"><Link to="/work">← All work</Link><Link to={`/work/${next.slug}`}>Next: {next.name} →</Link></nav>
  </article>
}
export function NotFoundPage() { return <div className="page page-narrow not-found"><p className="prompt">~ $ cd ?</p><h1>No page here</h1><p>Type WORK, EXP or MSG in the command bar, or go back home.</p><Link className="btn btn-primary" to="/"><kbd>F1</kbd>Go home</Link></div> }
