"use client";

import { useState } from "react";

const leaves = [["2", "rubbed out"], ["132", "rubbed out"], ["184", "crossed out"], ["186", "rubbed out"]] as const;

/** The four places where the book had the name of its church, before and after. */
export function Leaves() {
  const [later, setLater] = useState(false);
  return (
    <figure className="rx-leaves" data-later={later}>
      <div className="rx-leaves-row">{leaves.map(([leaf, now]) => (
        <div key={leaf} data-leaf={leaf}>
          <div><img src={`/research/ethiopia-${leaf}-1976.webp`} alt="" width={420} height={525} loading="lazy" /><img src={`/research/ethiopia-${leaf}-2015.webp`} alt="" width={420} height={525} loading="lazy" /></div>
          <p>Leaf {leaf}<span>{later ? now : "the name"}</span></p>
        </div>
      ))}</div>
      <div className="rx-bar"><div>
        <button type="button" aria-pressed={!later} onClick={() => setLater(false)}>1976, in Ethiopia</button>
        <button type="button" aria-pressed={later} onClick={() => setLater(true)}>2015, in Chicago</button>
      </div></div>
      <figcaption>A drawing. The photographs can only be seen at the library that keeps them: <a href="https://www.vhmml.org/readingRoom/view/206875">the film from 1976</a>, image 192, and <a href="https://www.vhmml.org/readingRoom/view/875576">the book in 2015</a>, image 184. Look at the last line of the second column.</figcaption>
    </figure>
  );
}
