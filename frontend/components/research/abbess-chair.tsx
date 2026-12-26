"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const days = [
  { label: "12 Nov, the paper", quote: "Better not to be a virgin than to be an arrogant one.", who: "Friar Bernardo de Medina, for a nun with a past", chair: "A tall armchair with a blue cushion, intact" },
  { label: "14 Nov, the vote", quote: "…until they broke her chair and tore her cushion.", who: "The Mugaburu diary of Lima, on the losing side", chair: "The same armchair in pieces on the floor, with feathers coming out of the torn cushion" },
];
// Repeatable numbers between 0 and 1, so the server and the browser draw the same feathers.
const chance = (seed: number) => { const value = Math.sin(seed * 12.9898) * 43758.5453; return value - Math.floor(value); };
const feathers = Array.from({ length: 54 }, (_, index) => {
  const turn = -Math.PI * chance(index + 1), reach = 30 + 150 * chance(index * 1.7 + 2), settled = index % 5 > 0;
  const x = -112 + Math.cos(turn) * reach * .62, y = settled ? -4 + 34 * chance(index * 2.3 + 5) : -70 + Math.sin(turn) * reach * 1.5;
  return { x: x.toFixed(0), y: y.toFixed(0), r: (chance(index * 3.1) * 360 - 180).toFixed(0), s: (.7 + .7 * chance(index * 4.7)).toFixed(2), t: (.9 + 1.5 * chance(index * 5.9)).toFixed(2) };
});
const nails = (x0: number, y0: number, x1: number, y1: number, count: number) => Array.from({ length: count }, (_, index) => {
  const k = index / (count - 1);
  return <circle key={`${x0} ${y0} ${index}`} cx={(x0 + (x1 - x0) * k).toFixed(1)} cy={(y0 + (y1 - y0) * k).toFixed(1)} r="3.6" />;
});

/** One piece of the chair, drawn around its own centre. It falls by x and y and turns r degrees. */
function Piece({ at, fall, delay = 0, children }: { at: readonly [number, number]; fall: readonly [x: number, y: number, r: number]; delay?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`} style={{ "--x": `${fall[0]}px`, "--y": `${fall[1]}px`, "--r": `${fall[2]}deg`, "--d": `${delay}s` } as CSSProperties}>
      <g className="rx-fall-x"><g className="rx-fall-y">{children}</g></g>
    </g>
  );
}
const post = <><rect x="-9" y="-92" width="18" height="184" /><rect className="rx-brass" x="-8" y="-101" width="16" height="7" /><circle className="rx-brass" cy="-111" r="11" /></>;
const leg = <><rect x="-9" y="-92" width="18" height="184" /><rect x="-13" y="82" width="26" height="12" /></>;
const arm = <><path d="M-26-12 2-11Q26-9 27 8A14 14 0 0 1-1 9Q-6 3-26 3Z" /><path className="rx-carved" d="M19 8A6.5 6.5 0 1 1 12 1.5" /></>;

export function AbbessChair() {
  const [day, setDay] = useState(0), vote = useRef(0);
  // In the room, the chair that breaks is the one by the desk, a moment after someone comes to see it.
  useEffect(() => { window.dispatchEvent(new CustomEvent("rx-chair", { detail: day === 1 })); }, [day]);
  useEffect(() => {
    const open = (event: Event) => {
      window.clearTimeout(vote.current); setDay(0);
      if ((event as CustomEvent<string | null>).detail === "lima") vote.current = window.setTimeout(() => setDay(1), 3200);
    };
    window.addEventListener("rx-open", open);
    return () => { window.clearTimeout(vote.current); window.removeEventListener("rx-open", open); };
  }, []);
  return (
    <div className="rx-chair" data-broken={day === 1}>
      <div className="rx-chair-room">
        <blockquote><p>“{days[day].quote}”</p><footer>{days[day].who}</footer></blockquote>
        <svg viewBox="-255 -500 510 560" preserveAspectRatio="xMidYMax meet" role="img" aria-label={days[day].chair}>
          <rect className="rx-floor" x="-900" y="-14" width="1800" height="400" />
          <Piece at={[-78, -66]} fall={[-34, 50, -86]} delay={.05}><rect x="-6" y="-60" width="12" height="116" /></Piece>
          <Piece at={[78, -66]} fall={[2, 0, 2]} delay={.1}><rect x="-6" y="-60" width="12" height="116" /></Piece>
          <Piece at={[-90, -236]} fall={[40, 226, -82]} delay={.02}>{post}</Piece>
          <Piece at={[90, -236]} fall={[20, 16, 10]} delay={.06}>{post}</Piece>
          <Piece at={[0, -258]} fall={[112, 198, 66]}>
            <rect className="rx-velvet" x="-84" y="-62" width="168" height="124" rx="4" /><rect className="rx-stitch" x="-66" y="-44" width="132" height="88" />
            <path className="rx-stitch" d="M0-34C32-28 36 13 0 34-36 13-32-28 0-34ZM0-20V20M-12-6H12" />
            {nails(-77, -54, 77, -54, 12)}{nails(-77, 54, 77, 54, 12)}{nails(-77, -40, -77, 40, 7)}{nails(77, -40, 77, 40, 7)}
          </Piece>
          <Piece at={[0, -128]} fall={[8, 60, -25]} delay={.1}><path className="rx-velvet rx-velvet-top" d="M-84-24H84L112 6H-112Z" /><rect className="rx-velvet" x="-112" y="6" width="224" height="21" />{nails(-104, 16, 104, 16, 17)}</Piece>
          <Piece at={[0, -58]} fall={[14, 34, -15]} delay={.12}>
            <path d="M-106-15H106V6Q92.7 24 79.5 6 66.2 24 53 6 39.7 24 26.5 6 13.2 24 0 6-13.2 24-26.5 6-39.7 24-53 6-66.2 24-79.5 6-92.7 24-106 6Z" />
            {[-84, -56, -28, 0, 28, 56, 84].map(x => <circle key={x} className="rx-carved" cx={x} cy="-3" r="8" />)}
          </Piece>
          <Piece at={[0, -16]} fall={[-4, 8, -1]} delay={.16}><rect x="-106" y="-5" width="212" height="10" /></Piece>
          <Piece at={[-112, -94]} fall={[4, 92, -86]} delay={.04}>{leg}</Piece>
          <Piece at={[112, -94]} fall={[2, 0, 2]} delay={.12}>{leg}</Piece>
          <Piece at={[-104, -196]} fall={[196, 206, 24]}><g transform="scale(-1 1)">{arm}</g></Piece>
          <Piece at={[104, -196]} fall={[16, 22, 14]} delay={.1}>{arm}</Piece>
          <Piece at={[0, -160]} fall={[-112, 146, -7]}>
            <path className="rx-cushion" d="M-92-23Q0-36 92-23 98 0 92 23 0 33-92 23-98 0-92-23Z" />
            <path className="rx-tassel" d="M-92-23-108-34-100-16ZM92-23 108-34 100-16ZM-92 23-108 34-100 16ZM92 23 108 34 100 16Z" />
            <path className="rx-tear" d="M-50 2-34-15-22-5-4-20 10-6 28-17 46 1 30 11 14 5 0 17-18 7-34 15Z" />
          </Piece>
          <g className="rx-feathers">{feathers.map((feather, index) => (
            <path key={index} d="M-13 1C-7-6 7-7 13-1 7 5-6 6-13 1Z" style={{ "--x": `${feather.x}px`, "--y": `${feather.y}px`, "--r": `${feather.r}deg`, "--s": feather.s, "--t": `${feather.t}s` } as CSSProperties} />
          ))}</g>
        </svg>
      </div>
      <div className="rx-bar" role="group" aria-label="Day in November 1686">
        {days.map((item, index) => <button key={item.label} type="button" aria-pressed={day === index} onClick={() => { window.clearTimeout(vote.current); setDay(index); }}>{item.label}</button>)}
      </div>
    </div>
  );
}
