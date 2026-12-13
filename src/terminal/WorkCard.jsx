import { Link } from 'react-router-dom'
import ProjectVisual from './ProjectVisual'

export default function WorkCard({ project, feature = false }) {
  const positive = ['LIVE', 'PUBLISHED ON PYPI', 'PUBLIC DEMO'].includes(project.result)
  const inner = <>
    <div className="card-visual"><div className="pv-wrap"><ProjectVisual project={project} /></div></div>
    <div className="card-body">
      <div className="card-meta"><span className="card-code">{project.code}</span><span className={`status ${positive ? 'status-up' : ''}`}>{project.result.toLowerCase()}</span></div>
      <h3>{project.name}</h3>
      <p>{project.summary}</p>
      <div className="card-foot"><span className="card-stack">{project.stack}</span><span className="card-arrow" aria-hidden="true">↗</span></div>
    </div>
  </>
  return project.caseStudy
    ? <Link to={`/work/${project.slug}`} className={`work-card ${feature ? 'work-card-feature' : ''}`} aria-label={`${project.name} case study`}>{inner}</Link>
    : <article className={`work-card ${feature ? 'work-card-feature' : ''}`}>{inner}</article>
}
