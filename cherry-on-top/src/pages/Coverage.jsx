import { coverage } from '../data/coverage.js'

// Hidden page for the viva: open /coverage. Not linked from the menu.
export default function Coverage() {
  return (
    <section className="section container">
      <h1 className="section-title">Syllabus coverage (lectures 1-72)</h1>
      {coverage.map((g) => (
        <div key={g.group} className="coverage-group">
          <h2>{g.group}</h2>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Topic</th><th>Where it is used</th></tr></thead>
              <tbody>{g.rows.map(([topic, where]) => <tr key={topic}><td>{topic}</td><td>{where}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  )
}
