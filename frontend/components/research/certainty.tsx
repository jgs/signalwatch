export function Certainty({ rows }: { rows: readonly { claim: string; value: string; level?: number }[] }) {
  return (
    <div className="rx-certainty">
      <h3>How sure I am</h3>
      <dl>{rows.map(row => <div key={row.claim}>
        <dt>{row.claim}</dt><dd>{row.value}</dd>
        {row.level ? <span aria-hidden="true"><i style={{ width: `${row.level}%` }} /></span> : null}
      </div>)}</dl>
    </div>
  );
}
