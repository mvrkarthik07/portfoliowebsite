// The project's real processing steps, joined by connectors that carry a travelling pulse.
export default function Pipeline({ steps }) {
  if (!steps?.length) return null
  return <ol className="pipeline" style={{ '--steps': steps.length }}>
    {steps.map((step, index) => <li key={step} style={{ '--i': index }}>
      <span className="pipeline-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="pipeline-name">{step}</span>
      {index < steps.length - 1 && <span className="pipeline-link" aria-hidden="true"><i /></span>}
    </li>)}
  </ol>
}
