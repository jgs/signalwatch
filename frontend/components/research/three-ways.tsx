"use client";

import { useState } from "react";

// What the governor wrote about each way, first on 25 May and then on 2 July 1598.
const ways = [
  { name: "Ban them openly", note: "Spain and France had just made peace.",
    may: ["That they be openly refused entry, except those who bring goods.", "a la clara se les inpida la entrada"],
    july: ["Now, out of respect for the peace, this way could have its drawbacks.", "agora por Respeto de las pazes"] },
  { name: "Ban them on the grounds of poor health", note: "By July this is his favourite.",
    may: ["That on the grounds of poor health the same ban be placed on them.", "a titulo de la poca salud"],
    july: ["The last, and the one held to be the most effective.", "el Ultimo y que se tiene por el mas eficaz"] },
  { name: "Have the Inquisition question them", note: "In May this was his favourite.",
    may: ["This way seems gentler, and very effective.", "mas suave y de gran efecto"],
    july: ["This way will have little effect, though it will have some.", "de poco effeto aunque no dexara de serlo de alguno"] },
] as const;

export function ThreeWays() {
  const [picked, setPicked] = useState<number | null>(null);
  const way = picked === null ? null : ways[picked];
  return (
    <div className="rx-ways">
      <h3>You are Philip II. Which way do you choose?</h3>
      <div className="rx-ways-options">{ways.map((item, index) => <button key={item.name} type="button" aria-pressed={picked === index} onClick={() => setPicked(index)}>{item.name}</button>)}</div>
      <div className="rx-ways-answer" role="status">
        {way ? <>
          <dl>
            <div><dt>25 May</dt><dd>“{way.may[0]}” <span lang="es">{way.may[1]}</span></dd></div>
            <div><dt>2 July</dt><dd>“{way.july[0]}” <span lang="es">{way.july[1]}</span></dd></div>
          </dl>
          <p>{way.note} What the king decided in the end, I don’t know.</p>
        </> : <p className="rx-ways-order">“Your Majesty will order whatever is best.” <span>The governor closes his letter of 25 May 1598</span></p>}
      </div>
    </div>
  );
}
