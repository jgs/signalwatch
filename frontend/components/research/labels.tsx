"use client";

import { useState } from "react";

type Thing = { id: "portrait" | "pendant" | "medal"; museum: string; href: string; label: string; answer: string; how: string };
const things: readonly Thing[] = [
  { id: "portrait", museum: "The Met, New York", href: "https://www.metmuseum.org/art/collection/search/335864", label: "Portrait of Bartholomeo Ehrenfüller(?)", answer: "Bartholomäus Khevenhüller, an Austrian nobleman", how: "He lived from 1539 to 1613. His name is written in two lines under the drawing." },
  { id: "pendant", museum: "Science Museum, London", href: "https://collection.sciencemuseumgroup.org.uk/objects/co68949", label: "possibly political slogan inscribed on it", answer: "“Long live Italian Tripoli”, about 1911", how: "Each side has half of the strokes. When it spins, the eye joins them: W Tripoli italiana." },
  { id: "medal", museum: "Science Museum, London", href: "https://collection.sciencemuseumgroup.org.uk/objects/co74288", label: "unidentified naval action", answer: "Admiral Vernon takes Porto Bello, in Panama, in 1739", how: "The rim says “Admiral Vernon” on one side and “with six ships” on the other." },
];
const Picture = ({ name, alt, size, className }: { name: string; alt: string; size: readonly [number, number]; className?: string }) => <img className={className} src={`/research/label-${name}.webp`} alt={alt} width={size[0]} height={size[1]} loading="lazy" draggable={false} />;

/** Three objects in their cases. Touching one of them corrects its label. */
export function Labels() {
  const [read, setRead] = useState<Partial<Record<Thing["id"], boolean>>>({});
  return (
    <ul className="rx-labels">{things.map(({ id, museum, href, label, answer, how }) => {
      const open = !!read[id];
      return (
        <li key={id} data-read={open}>
          <button type="button" className={`rx-case rx-case-${id}`} aria-expanded={open} aria-controls={`label-${id}`} onClick={() => setRead({ ...read, [id]: !open })}>
            {id === "portrait" ? <><Picture name="portrait" size={[760, 898]} alt="Drawing of a bearded man in armour, with two handwritten lines below" /><Picture className="rx-case-strip" name="portrait-name" size={[1100, 140]} alt="The two handwritten lines: Bartholome Khevenhüller zu Aichelberg, Freyherr, Graff zu Franckenburg" /></> : null}
            {id === "pendant" ? <><Picture name="pendant" size={[620, 889]} alt="Silver mount of a pendant" /><span className="rx-case-disc"><Picture name="pendant-front" size={[460, 460]} alt="A disc with broken strokes that spell nothing" /><Picture name="pendant-back" size={[460, 460]} alt="" /></span><Picture className="rx-case-both" name="pendant-both" size={[460, 460]} alt="Both sides together: W Tripoli italiana" /></> : null}
            {id === "medal" ? <><span className="rx-case-coin"><Picture name="medal-front" size={[640, 633]} alt="Worn bronze medal with an admiral" /><Picture name="medal-back" size={[640, 628]} alt="The other side, with ships entering a harbour" /></span><Picture className="rx-case-strip" name="medal-vernon" size={[1000, 141]} alt="Letters from the rim: Admiral Vernon" /><Picture className="rx-case-strip" name="medal-ships" size={[1000, 147]} alt="Letters from the rim: with six ships" /></> : null}
            <span className="rx-case-cue">{open ? "Back to the label" : "Read the object"}</span>
          </button>
          <div className="rx-label" id={`label-${id}`}>
            <p><a href={href}>{museum}</a></p>
            <p><del data-on={open}>{label}</del></p>
            <div inert={!open}><div><p>{answer}</p><p>{how}</p></div></div>
          </div>
        </li>
      );
    })}</ul>
  );
}
