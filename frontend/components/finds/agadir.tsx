import type { ComponentProps } from "react";
import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { Out } from "@/components/research/out";

const repository = "https://github.com/jgs/agadir-1731";

// One line across the page: a storm swell on the left, a seismograph trace on the right.
const drift = "M0 100" + Array.from({ length: 700 }, (_, index) => {
  const x = (index + 1) * 2, k = x / 1400, sea = Math.pow(1 - k, .8), quake = Math.pow(k, 2.6);
  const swell = Math.sin(x / 24) * 42 * sea + Math.sin(x / 57 + 1) * 24 * sea;
  const shake = (index % 2 ? 1 : -1) * (Math.abs(Math.sin(index * 12.9898) * 43758.5453 % 1)) * 98 * quake * (.35 + .65 * Math.abs(Math.sin(x / 71)));
  return `L${x} ${(100 + swell + shake).toFixed(1)}`;
}).join("");

const chain: readonly { year: string; who: string; says: string; note: string; clip?: ComponentProps<typeof Clip>; plate?: string }[] = [
  { year: "1731", who: "A letter from Agadir", says: "Fourteen days of storm", note: "Half the city is in ruins and every ship in port is lost. It mentions no tremor.", clip: { name: "agadir-1731", size: [855, 400], alt: "Printed page of the Gazeta de Lisboa, in Portuguese", marks: [[60, 35, 40, 9], [26, 43, 13, 8]] } },
  { year: "1780", who: "Raynal", says: "An earthquake destroyed part of it", note: "The earliest mention of a tremor I have found. He gives no source.", clip: { name: "agadir-1780", size: [830, 388], alt: "Printed page of Raynal’s history, in French", marks: [[37, 31, 60, 12]] } },
  { year: "1822", who: "Journal des voyages", says: "An earthquake destroyed part of it", note: "Almost the same sentence as Raynal, forty-two years on.", plate: "« Un tremblement de terre qui en 1731 en détruisit une partie »" },
  { year: "1840", who: "Von Hoff’s earthquake catalogue", says: "An earthquake lays waste the city", note: "It cites the 1822 magazine. A part of the city has become all of it.", clip: { name: "agadir-1840", size: [940, 440], alt: "Printed page of Von Hoff’s catalogue, in German", marks: [[57, 44, 42, 10]] } },
  { year: "2005", who: "El Mrabet, as others cite him", says: "Intensity IX", note: "The storm now has a figure used to study seismic risk. I have not been able to read this work directly.", plate: "IX" },
];

export function Agadir() {
  return (
    <section className="rx-agadir" id="agadir" data-find="agadir" aria-labelledby="agadir-title">
      <div className="rx-wide">
        <header><p className="rx-year">1731</p><h2 id="agadir-title">How a storm became an earthquake</h2>
          <p className="rx-lead">Catalogues list an earthquake that destroyed Agadir, Morocco, in 1731. A letter written there that February describes something else.</p></header>
      </div>
      <svg className="rx-drift" viewBox="0 0 1400 200" preserveAspectRatio="none" aria-hidden="true"><path d={drift} /></svg>
      <div className="rx-wide">
        <ol className="rx-chain">{chain.map(link => (
          <li key={link.year}>
            {link.clip ? <Clip {...link.clip} /> : <div className={link.plate === "IX" ? "rx-plate rx-plate-large" : "rx-plate"} lang={link.plate === "IX" ? undefined : "fr"}>{link.plate}</div>}
            <p className="rx-chain-year">{link.year}</p><h3>{link.says}</h3><p><strong>{link.who}.</strong> {link.note}</p>
          </li>))}
          <li className="rx-chain-end">
            <p className="rx-lead">Moreira and others already doubted this earthquake in 1993. What I add is what happened instead, told by someone who was there, and an earlier source for the mistake.</p>
            <div className="rx-links"><Out href={repository}>Report</Out><Out href={`${repository}/blob/main/transcripciones.md`}>Original texts</Out></div>
          </li>
        </ol>
        <Certainty rows={[
          { claim: "A storm ruined half of Agadir in February 1731", value: "97%", level: 97 },
          { claim: "The earthquake is that storm, misremembered", value: "85%", level: 85 },
          { claim: "Nobody had published this", value: "85%", level: 85 },
        ]} />
      </div>
    </section>
  );
}
