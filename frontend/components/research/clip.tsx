export type Mark = readonly [left: number, top: number, width: number, height: number];

/** A crop of an original page with its key words highlighted. Marks are percentages of the crop. */
export function Clip({ name, size, alt, marks }: { name: string; size: readonly [number, number]; alt: string; marks: readonly Mark[] }) {
  return (
    <div className="rx-clip" style={{ aspectRatio: `${size[0]} / ${size[1]}` }}>
      <img src={`/research/${name}.webp`} alt={alt} width={size[0]} height={size[1]} loading="lazy" />
      {marks.map(([left, top, width, height]) => <i key={`${left} ${top}`} aria-hidden="true" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }} />)}
    </div>
  );
}
