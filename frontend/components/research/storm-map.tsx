"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { atlantic } from "@/lib/research-maps";

const at = (lon: number, lat: number) => [(lon + 34) * 83.867, (39.8 - lat) * 100] as const;
const START = 12, END = 36;
// Hours run from noon on 25 October (12) to noon on 26 October (36).
const places = [
  { name: "La Orotava", at: at(-16.523, 28.391), from: 14, to: 18, label: [-22, -18, "end"] },
  { name: "Santa Cruz", at: at(-16.255, 28.468), from: 15, to: 18, label: [20, -14, "start"] },
  { name: "Portimão", at: at(-8.538, 37.139), from: 28, to: 36, label: [-14, -24, "end"] },
  { name: "Ayamonte", at: at(-7.408, 37.213), from: 31, to: 35, label: [-14, -28, "start"] },
  { name: "Huelva", at: at(-6.94, 37.266), from: 31, to: 35, label: [24, 16, "start"] },
  { name: "Cádiz", at: at(-6.283, 36.533), from: 28, to: 32, label: [-24, 26, "end"] },
] as const;
const moments = [
  { until: 14, where: "La Orotava, Tenerife", text: "Two days before, the south wind had begun to blow hard, growing sharper every day.", who: "A Jesuit, almost certainly Alonso Cadenas" },
  { until: 15, where: "La Orotava, Tenerife", text: "The whole valley began to fill with crows. Behind them came a red dust, down from the summit.", who: "The same Jesuit" },
  { until: 18, where: "La Orotava, Tenerife", text: "Had it gone on any longer, the whole island would have been laid waste.", who: "The same Jesuit. In Santa Cruz, nine of the eleven ships in port were lost" },
  { until: 28, where: "Open sea", text: "", who: "" },
  { until: 31, where: "Bay of Cádiz", text: "In the day watch a storm came upon us. Struck topmasts and yards.", who: "Log of the Dutch warship Rossem" },
  { until: 35, where: "Lepe, near Ayamonte", text: "The wind carried a small bell from the church tower so far that nobody has found it yet.", who: "Gazeta de Lisboa, 19 November 1722" },
  { until: 99, where: "Seville", text: "In Seville it caused little trouble. In Huelva, Moguer and San Juan del Puerto it did a good deal of damage.", who: "Anonymous Seville diary" },
];
const orotava = places[0].at, ayamonte = places[3].at;
// 16:00 at La Orotava and 09:00 at Ayamonte are the middle of each reported spell.
const centre = (time: number) => { const k = (time - 16) / 17; return [orotava[0] + (ayamonte[0] - orotava[0]) * k, orotava[1] + (ayamonte[1] - orotava[1]) * k]; };
const arms = Array.from({ length: 22 }, (_, index) => {
  const turn = index * 137.5 * Math.PI / 180, inner = 34 + (index * 53) % 130, sweep = 1.1 + (index % 4) * .28;
  return "M" + Array.from({ length: 16 }, (_, step) => {
    const k = step / 15, angle = turn + k * sweep, radius = inner + k * k * 74;
    return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
  }).join("L");
});
const clock = (time: number) => {
  const minutes = Math.round(time * 4) * 15, hour = Math.floor(minutes / 60) % 24, rest = minutes % 60;
  const label = hour === 0 && !rest ? "midnight" : hour === 12 && !rest ? "noon" : `${hour % 12 || 12}${rest ? `:${String(rest).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
  return { day: minutes >= 1440 ? "26 October 1722" : "25 October 1722", label };
};

export function StormMap() {
  const [time, setTime] = useState(16);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) { started.current = true; setTime(START); setPlaying(true); }
      if (!entry.isIntersecting) setPlaying(false);
    }, { threshold: .45 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = 0;
    const tick = (now: number) => {
      const step = last ? Math.min(now - last, 60) / 1000 * 1.35 : 0;
      last = now;
      setTime(previous => Math.min(END, previous + step));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => { if (time >= END) setPlaying(false); }, [time]);

  const moment = moments.find(item => time < item.until) ?? moments[moments.length - 1];
  const unseen = moment.where === "Open sea";
  const [x, y] = centre(time);
  const when = clock(time);
  const [startX, startY] = centre(START), [endX, endY] = centre(END);

  return (
    <div ref={root} className="rx-storm">
      <svg className="rx-storm-map" viewBox={`0 0 ${atlantic.w} ${atlantic.h}`} preserveAspectRatio="xMaxYMid slice" role="img"
        aria-label="Map of the Atlantic between the Canary Islands and south-west Spain, with the assumed path of the 1722 storm">
        <path className="rx-land" d={atlantic.d} />
        <path className="rx-route" d={`M${startX} ${startY}L${endX} ${endY}`} />
        <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} className={unseen ? "rx-eye rx-eye-unseen" : "rx-eye"}>
          <g className="rx-swirl">{arms.map((d, index) => <path key={index} d={d} />)}</g>
        </g>
        {places.map(place => <g key={place.name} transform={`translate(${place.at[0]} ${place.at[1]})`} className={time >= place.from && time <= place.to ? "rx-place rx-place-on" : "rx-place"}>
          <circle r="22" /><circle r="8" /><text className={place.name === "La Orotava" || place.name === "Huelva" ? "rx-wide-only" : undefined} x={place.label[0]} y={place.label[1]} textAnchor={place.label[2]}>{place.name}</text>
        </g>)}
      </svg>
      <div className="rx-storm-panel">
        <p className="rx-storm-time"><span>{when.day}</span>{when.label}</p>
        <div className="rx-storm-quote">
          {unseen ? <p>Nobody has been found who saw it cross. This night is the gap in the evidence.</p> : <blockquote>“{moment.text}”</blockquote>}
          <p>{unseen ? "A ship’s log from these hours could settle it" : moment.who}</p>
        </div>
        <div className="rx-storm-controls">
          <button type="button" aria-label={playing ? "Pause the storm" : "Play the storm"} onClick={() => { if (time >= END) setTime(START); setPlaying(!playing); }}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
          <input type="range" id="storm-time" min={START} max={END} step={.25} value={time} aria-label="Time of the storm" aria-valuetext={`${when.label}, ${when.day}`}
            onChange={event => { started.current = true; setPlaying(false); setTime(Number(event.target.value)); }} />
        </div>
      </div>
    </div>
  );
}
