"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useNear } from "./near";

const lines = ["Nullus argento", "color est avaris", "abdito terris", "nisi temperato", "splendeat usu"];

/** A drawing of the worn stone and a lamp to light it from the side. In flat light there is nothing to read. */
export function Stone() {
  const view = useRef<HTMLDivElement>(null), [lamp, setLamp] = useState<readonly [number, number] | null>(null), [read, setRead] = useState(false), [held, setHeld] = useState(false), near = useNear(view);
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" && !event.isPrimary) return;
    const box = event.currentTarget.getBoundingClientRect();
    setHeld(true); setLamp([(event.clientX - box.left) / box.width * 100, (event.clientY - box.top) / box.height * 100]);
  };
  const from = (x: number) => { setHeld(false); setLamp([x, 46]); };
  return (
    <figure className="rx-stone" data-read={read} data-idle={!lamp} data-near={near} data-held={held} style={lamp ? { "--lamp-x": `${lamp[0]}%`, "--lamp-y": `${lamp[1]}%` } as CSSProperties : undefined}>
      <div ref={view} className="rx-stone-view" onPointerMove={follow} onPointerDown={follow}>
        <img src="/research/stone-flat.webp" alt="Drawing of a worn stone. In flat light it looks blank" width={1400} height={868} loading="lazy" draggable={false} />
        <img className="rx-stone-left" src="/research/stone-left.webp" alt="" width={1400} height={868} loading="lazy" draggable={false} />
        <img className="rx-stone-right" src="/research/stone-right.webp" alt="" width={1400} height={868} loading="lazy" draggable={false} />
        <img className="rx-stone-letters" src="/research/stone-letters.webp" alt="" width={1400} height={868} loading="lazy" draggable={false} />
        <i aria-hidden="true" />
      </div>
      <div className="rx-bar">
        <div><button type="button" onClick={() => from(6)}>Light from the left</button><button type="button" onClick={() => from(94)}>From the right</button></div>
        <button type="button" className="rx-bar-main" aria-pressed={read} onClick={() => setRead(!read)}>{read ? "Back to the stone" : "Read it"}</button>
      </div>
      <figcaption aria-live="polite">{read
        ? <><span lang="la">{lines.join(" ")}.</span> Silver has no colour while it lies hidden in the greedy earth. It only shines when it is used with measure.</>
        : <>My drawing of the stone. Move the lamp over it. The real photograph is in <a href="https://pop.culture.gouv.fr/notice/joconde/M0794018567">the museum’s record</a>.</>}</figcaption>
    </figure>
  );
}
