export function Certainty({ rows, title = "How sure I am" }: { rows: readonly { claim: string; value: string; level?: number }[]; title?: string }) {
  return (
    <div className="rx-certainty">
      <h3>{title}</h3>
      <dl>{rows.map(row => <div key={row.claim}>
        <dt>{row.claim}</dt><dd>{row.value}</dd>
        {row.level ? <span aria-hidden="true"><i style={{ width: `${row.level}%` }} /></span> : null}
      </div>)}</dl>
    </div>
  );
}
