"use client";

import { useEffect, useState } from "react";
import { act } from "./act";

/** At 0 the book is in Zaragoza and at 1 in London. In between nobody has written down where it was. */
const steps = [
  { year: "1912", at: 0, text: "A bibliographer finds it in the library of Zaragoza Cathedral, sewn together with two other books. Nobody knows of another copy." },
  { year: "1917", at: 0, text: "Konrad Haebler lists it in his catalogue and gives its address, the cathedral." },
  { year: "1953", at: .5, text: "During the 1950s more than 500 books leave the cathedral. Around 1953 or 1954 the collector Albert Ehrman buys a copy." },
  { year: "1961", at: .5, text: "A list of the cathedral’s missing books is printed. This one isn’t in it, but the list is incomplete." },
  { year: "1977", at: 1, text: "The British Library buys Ehrman’s copy." },
  { year: "1980", at: 1, text: "The library describes it and adds “Not in Haebler”. It is in Haebler, on page 113, with its old address." },
  { year: "Today", at: 1, text: "The only known copy is in London. I have found it in no Spanish catalogue." },
] as const;
const spines: readonly [x: number, width: number, height: number, tint: number][] = [
  [30, 34, 168, 0], [66, 26, 186, 1], [94, 40, 150, 2], [136, 24, 176, 3], [308, 30, 180, 1], [340, 38, 158, 0], [380, 24, 190, 2],
  [596, 38, 184, 3], [636, 26, 162, 0], [664, 34, 192, 2], [836, 28, 170, 1], [866, 40, 188, 0], [908, 24, 154, 3], [934, 36, 178, 2],
];

export function TwoCities() {
  const [step, setStep] = useState(0), { at, text } = steps[step];
  useEffect(() => { act("lleida", at); }, [at]);
  return (
    <figure className="rx-cities" data-at={at === .5 ? "between" : at ? "london" : "zaragoza"}>
      <svg viewBox="0 0 1000 400" role="img" aria-label={at === .5 ? "The booklet between the two shelves, with a question mark" : `The booklet on the shelf of ${at ? "London" : "Zaragoza"}`}>
        {spines.map(([x, width, height, tint]) => <g key={x} className={`rx-spine-${tint}`}><rect x={x} y={318 - height} width={width} height={height} /><path d={`M${x} ${318 - height + 26}h${width}M${x} ${318 - 34}h${width}`} /></g>)}
        <rect className="rx-cities-hole" x="178" y="146" width="112" height="172" /><rect className="rx-cities-hole" x="708" y="146" width="112" height="172" />
        <path className="rx-cities-shelf" d="M14 318H424V334H14ZM576 318H986V334H576Z" />
        <text x="219" y="378" textAnchor="middle">Zaragoza</text><text x="781" y="378" textAnchor="middle">London</text>
        <g className="rx-cities-x"><g className="rx-cities-y">
          <rect className="rx-cities-book" x="-54" y="-168" width="108" height="168" />
          <text textAnchor="middle"><tspan x="0" y="-118">Epistole</tspan><tspan x="0" y="-92">magni Turci</tspan><tspan x="0" y="-34">1490</tspan></text>
          <text className="rx-cities-doubt" x="0" y="-52" textAnchor="middle">?</text>
        </g></g>
      </svg>
      <div className="rx-bar"><div role="group" aria-label="Year">{steps.map(({ year }, index) => <button key={year} type="button" aria-pressed={index === step} onClick={() => setStep(index)}>{year}</button>)}</div></div>
      <figcaption role="status">{text}</figcaption>
    </figure>
  );
}
