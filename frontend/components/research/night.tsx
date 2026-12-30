"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { act } from "./act";

const hours = [
  { name: "9 pm", scene: "evening", text: "Gregoria de Torres, the wife of his friend, has spent the day on a visit with her pearl bracelets on. His own wife was there too. They stay until nine." },
  { name: "1:30 am", scene: "shock", text: "The earthquake “left no church, convent or house standing”. Escalera gets out with his wife and three children. Thirteen people die in his house, seven of them enslaved." },
  { name: "The rescue", scene: "rescue", text: "The two families lived wall to wall. He hears his friend calling for help from under the rubble and begins to dig. He has him “almost free”." },
  { name: "The second shock", scene: "again", text: "“Another shock came, as great as the first.” Part of a wall falls and kills his friend. Those who were digging barely escape." },
  { name: "4 pm", scene: "burial", text: "He buries his friend, the wife and their two children in one grave, “with no other priest or sacristan than me and two of my slaves”." },
  { name: "The pearls", scene: "pearls", text: "He has the whole house dug out. Everything he remembered turns up except the bracelets. “We don’t know where she put them.”" },
] as const;

/** A piece of the town, drawn from the middle of its base. It falls by x and y, turns r degrees and stays there. */
const Block = ({ at, fall, delay = 0, children }: { at: readonly [number, number]; fall: readonly [x: number, y: number, r: number]; delay?: number; children: ReactNode }) => (
  <g transform={`translate(${at[0]} ${at[1]})`} style={{ "--x": `${fall[0]}px`, "--y": `${fall[1]}px`, "--r": `${fall[2]}deg`, "--d": `${delay}s` } as CSSProperties}><g className="rx-night-x"><g className="rx-night-y">{children}</g></g></g>
);
const House = ({ width, height, door = 0 }: { width: number; height: number; door?: number }) => <>
  <rect className="rx-night-wall" x={-width / 2} y={-height} width={width} height={height} />
  <rect className="rx-night-lit" x={-width * .34} y={-height * .72} width={width * .16} height={height * .24} /><rect className="rx-night-lit" x={width * .16} y={-height * .72} width={width * .16} height={height * .24} />
  <rect className="rx-night-door" x={door - 11} y={-height * .42} width="22" height={height * .42} />
</>;
const Roof = ({ width, height }: { width: number; height: number }) => <path className="rx-night-roof" d={`M${-width / 2 - 12} 0L${-width / 2 + 16} ${-height}H${width / 2 - 16}L${width / 2 + 12} 0Z`} />;

/** The night of the earthquake, hour by hour, as the letter tells it. */
export function Night() {
  const [hour, setHour] = useState(0), { scene, text } = hours[hour], fallen = hour > 0;
  useEffect(() => { act("latacunga", hour); }, [hour]);
  return (
    <figure className="rx-night" data-scene={scene} data-fallen={fallen}>
      <div className="rx-night-view">
        <svg viewBox="0 0 1000 460" preserveAspectRatio="xMidYMax slice" role="img" aria-label={fallen ? "The same town in ruins" : "A small town at night, with a church and lit windows"}>
          <defs><radialGradient id="rx-lantern"><stop offset="0" stopColor="#ffcf6b" stopOpacity=".85" /><stop offset=".4" stopColor="#ffb94d" stopOpacity=".32" /><stop offset="1" stopColor="#ffb94d" stopOpacity="0" /></radialGradient></defs>
          <rect className="rx-night-sky" width="1000" height="460" /><rect className="rx-night-day" width="1000" height="460" />
          <g className="rx-night-stars">{[[60, 60], [150, 118], [236, 44], [318, 92], [402, 40], [508, 74], [596, 34], [664, 110], [742, 58], [828, 96], [906, 42], [960, 120], [104, 170], [560, 142], [790, 158]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={x % 3 ? 1.8 : 2.6} />)}</g>
          <circle className="rx-night-moon" cx="872" cy="92" r="30" /><circle className="rx-night-sun" cx="820" cy="104" r="40" />
          <path className="rx-night-hill" d="M0 330L170 214 262 262 400 150 470 188 560 128 690 246 800 196 1000 316V460H0Z" /><path className="rx-night-snow" d="M560 128L520 153 541 160 556 152 573 166 592 158 605 169Z" />
          <g className="rx-night-town">
            <Block at={[120, 400]} fall={[-8, 74, -3]} delay={.12}><House width={132} height={86} door={-6} /></Block><Block at={[120, 314]} fall={[-26, 72, -13]} delay={.05}><Roof width={132} height={30} /></Block>
            <Block at={[270, 400]} fall={[10, 92, 4]} delay={.2}><House width={124} height={104} door={8} /></Block><Block at={[270, 296]} fall={[22, 92, 17]} delay={.14}><Roof width={124} height={32} /></Block>
            <Block at={[470, 400]} fall={[6, 112, 2]} delay={.1}><rect className="rx-night-wall" x="-66" y="-136" width="132" height="136" /><rect className="rx-night-door" x="-17" y="-70" width="34" height="70" /><circle className="rx-night-lit" cy="-100" r="13" /></Block>
            <Block at={[470, 264]} fall={[34, 116, 22]} delay={.02}><path className="rx-night-roof" d="M-80 0L0-52 80 0Z" /></Block>
            <Block at={[372, 400]} fall={[-4, 96, -4]} delay={.16}><rect className="rx-night-wall" x="-31" y="-124" width="62" height="124" /></Block>
            <Block at={[372, 276]} fall={[-54, 104, -74]} delay={.04}><rect className="rx-night-wall" x="-31" y="-84" width="62" height="84" /><path className="rx-night-door" d="M-13 0V-44A13 13 0 0 1 13-44V0Z" /></Block>
            <Block at={[372, 192]} fall={[-124, 196, -118]}><path className="rx-night-roof" d="M-39 0L0-46 39 0Z" /><path className="rx-night-cross" d="M0-46V-78M-10-66H10" /></Block>
            <Block at={[634, 400]} fall={[-6, 84, -3]} delay={.08}><House width={118} height={96} door={-14} /></Block><Block at={[634, 304]} fall={[-16, 84, -16]} delay={.18}><Roof width={118} height={32} /></Block>
            <Block at={[754, 400]} fall={[8, 88, 3]} delay={.13}><House width={118} height={96} door={14} /></Block><Block at={[754, 304]} fall={[24, 86, 12]} delay={.03}><Roof width={118} height={32} /></Block>
            <Block at={[900, 400]} fall={[4, 70, 3]} delay={.22}><House width={140} height={82} door={2} /></Block><Block at={[900, 318]} fall={[18, 68, 9]} delay={.1}><Roof width={140} height={30} /></Block>
          </g>
          <path className="rx-night-ground" d="M0 398H1000V460H0Z" />
          <g className="rx-night-rubble">{Array.from({ length: 34 }, (_, i) => { const x = 40 + i * 28 + (i * 37) % 19, s = 9 + (i * 53) % 15; return <path key={i} d={`M${x} 401l${s * .3}-${s}h${s}l${s * .5} ${s}z`} />; })}</g>
          <g className="rx-night-lantern"><circle cx="694" cy="384" r="150" fill="url(#rx-lantern)" /><circle cx="694" cy="384" r="7" /></g>
          <g className="rx-night-grave"><path d="M438 402Q470 378 502 402Z" /><path d="M470 384V336M455 351H485" /></g>
          <g className="rx-night-pearls">{[652, 676].flatMap(x => Array.from({ length: 14 }, (_, i) => <circle key={`${x} ${i}`} cx={(x + Math.cos(i / 14 * Math.PI * 2) * 13).toFixed(1)} cy={(431 + Math.sin(i / 14 * Math.PI * 2) * 7.5).toFixed(1)} r="2.5" />))}</g>
        </svg>
      </div>
      <div className="rx-bar"><div role="group" aria-label="Hour">{hours.map(({ name }, index) => <button key={name} type="button" aria-pressed={index === hour} onClick={() => setHour(index)}>{name}</button>)}</div></div>
      <figcaption role="status">{text}</figcaption>
    </figure>
  );
}
