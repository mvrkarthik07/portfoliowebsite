import { useState } from 'react'
import { Link } from 'react-router-dom'
import VolSurface from './VolSurface'
import Field from './Field'
import DecodeText from './DecodeText'
import WorkCard from './WorkCard'
import { profile } from '../content/profile'
import { projects } from '../content/projects'
import { experience } from '../content/experience'
import { ticker } from '../content/ticker'
import { claims } from '../content/claims'
import { awards } from '../content/awards'
import activity from '../content/activity.json'

const copy = async (value, setCopied) => { try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { window.location.href = `mailto:${value}` } }

function Hero() {
  return <section id="des" className="hero" aria-labelledby="des-title">
    <VolSurface />
    <div className="hero-inner">
      <p className="prompt" data-enter="1">~ $ whoami</p>
      <h1 id="des-title" tabIndex={-1} className="hero-name"><DecodeText text="Karthik" /><DecodeText text="Manda" delay={260} /></h1>
      <p className="hero-thesis" data-enter="2">I build alpha-research tooling and local-first AI systems.</p>
      <ul className="hero-facts" data-enter="3">
        <li><span>BNP Paribas</span>{claims.bnpRole}, Wealth Management</li>
        <li><span>WorldQuant BRAIN</span>Research consultant, {claims.worldQuantTier}, {claims.iqcResult} at IQC 2026</li>
        <li><span>NTU Singapore</span>Computer Engineering, 2028</li>
      </ul>
      <div className="hero-actions" data-enter="4">
        <Link className="btn btn-primary" to="/work"><kbd>F2</kbd>View my work</Link>
        <a className="btn btn-ghost" href={profile.resume} target="_blank" rel="noopener noreferrer" aria-label="Download résumé PDF, opens in new tab"><kbd>F6</kbd>Download CV</a>
      </div>
    </div>
    <a className="hero-scroll" href="#work" aria-label="Scroll to selected work"><span /></a>
  </section>
}

function Tape() {
  const [paused, setPaused] = useState(false)
  return <div className="tape" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
    <div className={`tape-track ${paused ? 'paused' : ''}`} aria-hidden="true">{[0, 1, 2].map((n) => <div className="tape-set" key={n}>{ticker.map((item) => <span key={item}><b>{item.split(' ')[0]}</b>{item.slice(item.indexOf(' ') + 1)}<i>▲</i></span>)}</div>)}</div>
    <p className="sr-only">Recognition: {ticker.join(', ')}</p>
    <button type="button" className="tape-toggle" aria-label={paused ? 'Play ticker' : 'Pause ticker'} onClick={() => setPaused((x) => !x)}>{paused ? '▶' : '❚❚'}</button>
  </div>
}

function Work() {
  const [first, ...rest] = projects.slice(0, 3)
  return <section id="work" className="block" aria-labelledby="work-title">
    <header className="block-head">
      <h2 id="work-title" tabIndex={-1}>Selected work</h2>
      <p>Newest first. Each case study lists its limits, and private projects are described without source links.</p>
      <Link className="text-link" to="/work">All {projects.length} projects</Link>
    </header>
    <div className="work-feature-grid">
      <WorkCard project={first} feature />
      <div className="work-stack">{rest.map((project) => <WorkCard project={project} key={project.slug} />)}</div>
    </div>
  </section>
}

function Activity() {
  if (!activity.length) return null
  const max = Math.max(...activity.map((point) => point.count), 1)
  const points = activity.map((point, index) => `${(index / (activity.length - 1)) * 100},${44 - point.count / max * 40}`).join(' ')
  return <figure className="activity">
    <figcaption>Commits per week, last 26 weeks <span>peak {max}</span></figcaption>
    <svg viewBox="0 0 100 48" preserveAspectRatio="none" role="img" aria-label="Weekly GitHub commit counts"><polyline points={points} fill="none" stroke="var(--cyan)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>
  </figure>
}

function Recognition() {
  return <section id="awards" className="block" aria-labelledby="awards-title">
    <header className="block-head">
      <h2 id="awards-title" tabIndex={-1}>Recognition</h2>
      <p>Competition results from 2025 and 2026, each with the work behind it.</p>
      <Link className="text-link" to="/about">More about me</Link>
    </header>
    <ol className="awards">
      {awards.map((award) => {
        const body = <><span className="award-year">{award.year}</span><span className="award-event">{award.event}</span><span className="award-result">{award.result}</span><span className="award-detail">{award.detail}</span></>
        return <li key={award.event}>{'slug' in award ? <Link to={`/work/${award.slug}`}>{body}</Link> : <div>{body}</div>}</li>
      })}
    </ol>
  </section>
}

function Experience() {
  return <section id="exp" className="block" aria-labelledby="exp-title">
    <header className="block-head">
      <h2 id="exp-title" tabIndex={-1}>Experience</h2>
      <p>{"MCP servers for a bank's LLM agents, alpha research on WorldQuant BRAIN, and leading development at NTU's quant academy."}</p>
      <Link className="text-link" to="/experience">Every role</Link>
    </header>
    <div className="exp-layout">
      <ol className="timeline">
        {experience.filter((item) => item.featured).map((item) => <li key={item.slug} className={item.live ? 'is-live' : ''}>
          <Link to={`/experience/${item.slug}`}>
            <span className="timeline-when">{item.period || (item.live ? 'Ongoing' : 'Past')}</span>
            <span className="timeline-role">{item.role}</span>
            <span className="timeline-org">{item.org}</span>
            <span className="timeline-state">{item.live ? 'Current' : 'Completed'}</span>
          </Link>
        </li>)}
      </ol>
      <Activity />
    </div>
  </section>
}

function Contact() {
  const [copied, setCopied] = useState(false)
  return <section id="msg" className="close" aria-labelledby="msg-title">
    <Field />
    <div className="close-inner">
      <h2 id="msg-title" tabIndex={-1}>Hiring for 2028 in quant research, wealth technology or applied AI?</h2>
      <p>Email is the fastest way to reach me. The form works too.</p>
      <div className="close-actions">
        <button type="button" className="btn btn-primary" onClick={() => copy(profile.email, setCopied)}>{copied ? 'Email copied' : 'Copy my email'}</button>
        <Link className="btn btn-ghost" to="/contact">Send a message</Link>
      </div>
      <ul className="close-links">
        <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn, opens in new tab">LinkedIn ↗</a></li>
        <li><a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub, opens in new tab">GitHub ↗</a></li>
        <li><a href={profile.resume} target="_blank" rel="noopener noreferrer" aria-label="Résumé PDF, opens in new tab">Résumé PDF ↗</a></li>
        <li><a href={profile.resumeTech} target="_blank" rel="noopener noreferrer" aria-label="Engineering résumé PDF, opens in new tab">Engineering résumé ↗</a></li>
        <li><Link to="/archive">Poster archive</Link></li>
      </ul>
    </div>
  </section>
}

export default function Home() {
  return <div className="home"><Hero /><Tape /><Work /><Recognition /><Experience /><Contact /></div>
}
