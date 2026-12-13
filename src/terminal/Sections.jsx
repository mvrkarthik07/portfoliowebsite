import { Link, useParams, useSearchParams } from 'react-router-dom'
import { projects } from '../content/projects'
import { experience } from '../content/experience'
import { NotFoundPage } from './Pages'
import WorkCard from './WorkCard'

const filters = [['all', 'All'], ['quant', 'Quant'], ['ai', 'AI'], ['systems', 'Systems'], ['web', 'Web']]

export function WorkPage() {
  const [params, setParams] = useSearchParams()
  const filter = filters.some(([value]) => value === params.get('f')) ? params.get('f') : 'all'
  const visible = projects.filter((project) => filter === 'all' || project.domain === filter)
  const chooseFilter = (value) => setParams(value === 'all' ? {} : { f: value }, { replace: true })
  return <div className="page">
    <header className="page-intro">
      <p className="prompt">~ $ ls work/</p>
      <h1>Work</h1>
      <p>Systems, AI tools, quant research and web products, newest first. Each case study lists its limits; private projects have no source link.</p>
    </header>
    <div className="toolbar">
      <span className="toolbar-count">{visible.length} {visible.length === 1 ? 'project' : 'projects'}</span>
      <div className="chips" role="group" aria-label="Filter projects by area">{filters.map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => chooseFilter(value)}>{label}<span>{value === 'all' ? projects.length : projects.filter((p) => p.domain === value).length}</span></button>)}</div>
    </div>
    <div className="work-grid">{visible.map((project) => <WorkCard project={project} key={project.slug} />)}</div>
  </div>
}

export function ExperiencePage() {
  return <div className="page">
    <header className="page-intro"><p className="prompt">~ $ ls experience/</p><h1>Experience</h1><p>Professional work and campus leadership, with a page for each role.</p></header>
    {['Professional', 'Campus leadership'].map((category) => {
      const items = experience.filter((item) => item.category === category)
      return <section className="exp-group" key={category} aria-labelledby={`group-${category}`}>
        <h2 id={`group-${category}`}>{category} <span>{items.length}</span></h2>
        <ol className="timeline timeline-wide">{items.map((item) => <li key={item.slug} className={item.live ? 'is-live' : ''}><Link to={`/experience/${item.slug}`}>
          <span className="timeline-when">{item.period || (item.live ? 'Ongoing' : 'Past')}</span>
          <span className="timeline-role">{item.role}</span>
          <span className="timeline-org">{item.org}</span>
          <span className="timeline-summary">{item.summary}</span>
          <span className="timeline-state">{item.live ? 'Current' : 'Completed'}</span>
        </Link></li>)}</ol>
      </section>
    })}
  </div>
}

export function ExperienceDetailPage() {
  const { slug } = useParams()
  const item = experience.find((entry) => entry.slug === slug)
  if (!item) return <NotFoundPage />
  return <article className="page page-narrow">
    <Link className="back-link" to="/experience">← All experience</Link>
    <header className="page-intro">
      <p className="prompt">~ $ open experience/{item.slug}</p>
      <h1>{item.role}</h1>
      <p className="detail-org">{item.org}</p>
      <p>{item.summary}</p>
      <div className="detail-meta"><span className={`status ${item.live ? 'status-up' : ''}`}>{item.live ? 'Current' : 'Completed'}</span>{item.period && <span>{item.period}</span>}<span>{item.category}</span></div>
    </header>
    <section className="detail-section"><h2>What I do</h2><ul className="tick-list">{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></section>
    <nav className="page-next" aria-label="More"><Link to="/experience">← Experience</Link><Link to="/work">See the work →</Link></nav>
  </article>
}
