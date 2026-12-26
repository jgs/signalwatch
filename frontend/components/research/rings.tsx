"use client";

import { useState } from "react";
import { Certainty } from "./certainty";

// The photographs keep the turn and the crop they were published with, so that nobody can place the sites.
const rings = [
  {
    name: "Oval", years: [2006, 2011, 2023], scale: { metres: 50, share: 50 / 202 },
    seen: ["In 2006 the outer ring shows up dark.", "In 2011 it shows up pale, in the same place.", "In 2023 a second ring appears inside."],
    sure: [["It was dug by people", 93], ["It is prehistoric", 90], ["It is more than 4,000 years old", 83], ["Its ditches were unpublished", 90]],
    lines: [
      "M271 319C285 295 306 253 334 232C361 211 400 198 435 193C469 188 508 192 542 201C576 209 608 227 637 244C666 261 691 282 715 304C739 326 762 349 781 376C800 402 821 431 830 462C840 493 841 529 839 562C837 595 829 629 818 660C806 690 789 721 769 747C749 773 724 798 697 817C670 835 637 849 606 858C574 867 540 872 507 872C474 872 440 866 408 858C375 850 340 839 312 821C283 803 253 780 236 751C220 723 215 684 212 652C209 619 215 586 217 555C219 524 219 495 224 465C230 435 241 398 249 374C257 350 256 343 271 319Z",
      "M362 407C381 389 404 372 427 363C450 354 479 351 503 354C526 358 548 374 569 386C589 397 608 407 625 422C642 436 663 451 672 471C682 490 683 516 681 538C680 560 673 582 666 603C658 623 649 645 635 661C621 678 601 691 581 701C561 710 538 715 516 718C493 721 468 722 444 718C421 714 393 706 373 691C352 676 335 653 323 630C310 606 298 578 297 552C296 526 305 496 315 472C326 448 343 425 362 407Z",
    ],
  },
  {
    name: "Circle", years: [2007, 2023], scale: { metres: 20, share: 20 / 75 },
    seen: ["In 2007 the ring shows up dark in the crop.", "In 2023 it is there again, fainter."],
    sure: [["It was dug by people", 95], ["It is prehistoric", 84], ["It is more than 4,000 years old", 62], ["Its ditches were unpublished", 92]],
    lines: ["M485 225A217 217 0 0 1 485 659A217 217 0 0 1 485 225Z"],
  },
] as const;

export function Rings({ children }: { children: React.ReactNode }) {
  const [which, setWhich] = useState(0);
  const [shot, setShot] = useState(0);
  const [outline, setOutline] = useState(false);
  const ring = rings[which], year = ring.years[shot];
  const pick = (index: number) => { setWhich(index); setShot(0); setOutline(false); };
  return (
    <div className="rx-rings-split">
      <div className="rx-rings-copy">
        {children}
        <Certainty title={`How sure I am about the ${ring.name.toLowerCase()}`} rows={ring.sure.map(([claim, level]) => ({ claim, value: `${level}%`, level }))} />
      </div>
      <figure className="rx-rings-view">
        <div className="rx-rings-photo">
          {ring.years.map((item, index) => <img key={`${ring.name} ${item}`} src={`/research/${ring.name.toLowerCase()}-${item}.webp`} width={1080} height={1080} loading="lazy" data-on={index === shot}
            alt={index === shot ? `Aerial photograph from ${item} of a ploughed field with the faint line of ${which ? "a circle" : "an oval"}` : ""} aria-hidden={index !== shot} />)}
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-on={outline}>{ring.lines.map((d, index) => <path key={`${ring.name} ${index}`} d={d} pathLength={1} />)}</svg>
          <p className="rx-rings-scale" style={{ width: `${(ring.scale.share * 100).toFixed(2)}%` }}>{ring.scale.metres} m</p>
        </div>
        <div className="rx-bar">
          <div role="group" aria-label="Ring">{rings.map((item, index) => <button key={item.name} type="button" aria-pressed={which === index} onClick={() => pick(index)}>{item.name}</button>)}</div>
          <div role="group" aria-label="Year of the photograph">{ring.years.map((item, index) => <button key={item} type="button" aria-pressed={shot === index} onClick={() => setShot(index)}>{item}</button>)}</div>
          <button type="button" className="rx-bar-main" aria-pressed={outline} onClick={() => setOutline(!outline)}>{outline ? "Hide the outline" : "Show the outline"}</button>
        </div>
        <figcaption><span role="status">{ring.seen[shot]}</span><small>Photographs derived from PNOA 2006, 2007, 2011 and 2023, CC BY 4.0, scne.es. Turned and cropped on purpose. The plough lines are removed, except in 2007.</small></figcaption>
      </figure>
    </div>
  );
}
