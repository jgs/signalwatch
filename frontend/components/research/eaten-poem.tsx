"use client";

import { useEffect, useRef, useState } from "react";

// The lines about the termites, from images 30 and 31 of the manuscript.
const verses = [
  ["yo tube Concluido este poema", "I had this poem finished,"],
  ["siguieronme estos bichos Con gran tema", "and these bugs came after me, quite obsessed,"],
  ["pues ya los borradores â Cabados", "for with the drafts already done,"],
  ["deje los treinta dias ôlvidados", "I left them for thirty days, forgotten,"],
  ["Sobre Un Sitio formado de ladrillos", "in a place laid with bricks…"],
  ["âllo mis duros Versos Con Carcomas", "I find my hard verses full of wormholes,"],
  ["de Comejen roydos y Sin Comas", "gnawed by termites and without commas."],
  ["plegue â Dios que estos bichos Sean malditos", "God grant that these bugs be cursed"],
  ["porque âsi me royeron mis escriptos", "for gnawing at my writings so,"],
  ["por Cuia Causa lo que escrito lleuo", "which is why all that I have written"],
  ["bolui â poetizar todo de nuebo", "I have put into verse all over again."],
] as const;
const HOLE = "#f7a8b8", EDGE = "#a98a5b", CELL = 12, FULL = .46;
type Termite = { x: number; y: number; turn: number; speed: number; goal: { x: number; y: number } | null; walked: number; age: number; size: number };

export function EatenPoem() {
  const sheet = useRef<HTMLDivElement>(null);
  const holes = useRef<HTMLCanvasElement>(null);
  const bugs = useRef<HTMLCanvasElement>(null);
  const restart = useRef<() => void>(() => {});
  const [edition, setEdition] = useState(1);
  const [eaten, setEaten] = useState(false);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    const page = sheet.current, bite = holes.current?.getContext("2d"), draw = bugs.current?.getContext("2d");
    if (!page || !bite || !draw) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0, height = 0, frame = 0, last = 0, wait = 0, visible = false, started = false, done = false;
    let termites: Termite[] = [], commas: { x: number; y: number }[] = [], cells = new Uint8Array(0), gone = 0;
    let pointer: { x: number; y: number } | null = null;

    // They really do go for the commas first.
    const findCommas = () => {
      const box = page.getBoundingClientRect(), walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT), range = document.createRange(), found: typeof commas = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? "";
        for (let at = text.indexOf(","); at >= 0; at = text.indexOf(",", at + 1)) {
          range.setStart(node, at); range.setEnd(node, at + 1);
          const mark = range.getBoundingClientRect();
          found.push({ x: mark.left + mark.width / 2 - box.left, y: mark.bottom - mark.height * .28 - box.top });
        }
      }
      return found;
    };
    const begin = () => {
      width = page.clientWidth; height = page.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      for (const context of [bite, draw]) { context.canvas.width = width * ratio; context.canvas.height = height * ratio; context.setTransform(ratio, 0, 0, ratio, 0, 0); }
      commas = findCommas();
      cells = new Uint8Array(Math.ceil(width / CELL) * Math.ceil(height / CELL));
      gone = 0; done = false; last = 0; wait = 3.2;
      const many = Math.round(Math.min(18, Math.max(9, width / 70)));
      termites = Array.from({ length: many }, (_, index) => {
        const left = index % 2 === 0;
        return { x: left ? -14 - index * 5 : width + 14 + index * 5, y: height * (index + .5) / many, turn: left ? 0 : Math.PI, speed: 38 + Math.random() * 26, goal: null, walked: 0, age: 0, size: .85 + Math.random() * .4 };
      });
      setEaten(false);
    };
    const chew = (x: number, y: number, radius: number) => {
      bite.globalCompositeOperation = "destination-over"; bite.fillStyle = EDGE;
      bite.beginPath(); bite.arc(x, y, radius + 1.6, 0, 7); bite.fill();
      bite.globalCompositeOperation = "source-over"; bite.fillStyle = HOLE;
      bite.beginPath(); bite.arc(x, y, radius, 0, 7); bite.fill();
      const columns = Math.ceil(width / CELL), cell = Math.floor(y / CELL) * columns + Math.floor(x / CELL);
      if (x > 0 && y > 0 && x < width && y < height && !cells[cell]) { cells[cell] = 1; gone += 1; }
    };
    const advance = (step: number) => {
      const full = gone / cells.length > FULL;
      for (const termite of termites) {
        if (full) termite.goal = { x: termite.x < width / 2 ? -40 : width + 40, y: termite.y };
        else if (!termite.goal || Math.hypot(termite.goal.x - termite.x, termite.goal.y - termite.y) < 7) {
          let next = -1, best = Infinity;
          commas.forEach((comma, index) => { const far = Math.hypot(comma.x - termite.x, comma.y - termite.y); if (far < best) { best = far; next = index; } });
          termite.goal = next >= 0 ? commas.splice(next, 1)[0] : { x: Math.random() * width, y: Math.random() * height };
        }
        const near = pointer && !full && Math.hypot(pointer.x - termite.x, pointer.y - termite.y) < 260 ? pointer : termite.goal;
        const bend = Math.atan2(near.y - termite.y, near.x - termite.x) - termite.turn;
        termite.turn += Math.max(-3.4 * step, Math.min(3.4 * step, Math.atan2(Math.sin(bend), Math.cos(bend)))) + Math.sin(termite.age * 1.9 + termite.size * 40) * 2.6 * step + (Math.random() - .5) * 6 * step;
        termite.age += step;
        const distance = termite.speed * step;
        termite.x += Math.cos(termite.turn) * distance; termite.y += Math.sin(termite.turn) * distance;
        termite.walked += distance;
        if (termite.walked > 3) { termite.walked = 0; chew(termite.x, termite.y, (4.5 + Math.random() * 3.5) * termite.size); }
      }
      if (full && !done && termites.every(termite => termite.x < -20 || termite.x > width + 20)) { done = true; setEaten(true); }
    };
    const paint = (time: number) => {
      draw.clearRect(0, 0, width, height);
      for (const [index, termite] of termites.entries()) {
        draw.save(); draw.translate(termite.x, termite.y); draw.rotate(termite.turn); draw.scale(termite.size * 1.25, termite.size * 1.25);
        draw.strokeStyle = "#3b1d0b"; draw.lineWidth = 1; draw.beginPath();
        for (const [place, x] of [1.5, -1, -3.5].entries()) for (const side of [-1, 1]) { const swing = Math.sin(time / 46 + place * 2 + side + index) * 1.6; draw.moveTo(x, side * 1.5); draw.lineTo(x + swing, side * 5.4); }
        draw.moveTo(6, -1); draw.lineTo(9.5, -3); draw.moveTo(6, 1); draw.lineTo(9.5, 3); draw.stroke();
        draw.fillStyle = "#7c4a20"; draw.beginPath(); draw.ellipse(-4, 0, 5.4, 3, 0, 0, 7); draw.fill(); draw.beginPath(); draw.ellipse(1.4, 0, 2.6, 2.1, 0, 0, 7); draw.fill();
        draw.fillStyle = "#3b1d0b"; draw.beginPath(); draw.arc(5, 0, 2.5, 0, 7); draw.fill(); draw.restore();
      }
    };
    const tick = (now: number) => {
      const step = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      if (wait > 0) wait -= step; else advance(step);
      paint(now);
      frame = visible && !done ? requestAnimationFrame(tick) : 0;
    };
    const run = () => { cancelAnimationFrame(frame); last = 0; frame = requestAnimationFrame(tick); };
    restart.current = () => {
      const whole = !done;
      begin();
      if (!still) run();
      // Without motion there are no termites to watch: the button eats the sheet or restores it.
      else if (whole) { for (let index = 0; index < 9000 && !done; index += 1) advance(1 / 30); }
    };
    setCalm(still);

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible || still) return;
      if (!started) { started = true; begin(); }
      if (!done) run();
    }, { threshold: .3 });
    seen.observe(page);
    const resized = new ResizeObserver(() => { if (started && page.clientWidth !== width) { begin(); run(); } });
    resized.observe(page);
    const follow = (event: PointerEvent) => { const box = page.getBoundingClientRect(); pointer = { x: event.clientX - box.left, y: event.clientY - box.top }; };
    const lose = () => { pointer = null; };
    page.addEventListener("pointermove", follow); page.addEventListener("pointerdown", follow); page.addEventListener("pointerleave", lose);
    return () => { cancelAnimationFrame(frame); seen.disconnect(); resized.disconnect(); page.removeEventListener("pointermove", follow); page.removeEventListener("pointerdown", follow); page.removeEventListener("pointerleave", lose); };
  }, []);

  return (
    <figure className="rx-eaten">
      <div ref={sheet} className="rx-eaten-sheet">
        <ol key={edition}>{verses.map(([spanish, english], index) => <li key={spanish} style={{ animationDelay: `${index * .07}s` }}><span>{english}</span><span lang="es">{spanish}</span></li>)}</ol>
        <canvas ref={holes} aria-hidden="true" /><canvas ref={bugs} aria-hidden="true" />
      </div>
      <figcaption>
        <button type="button" className="rx-button" onClick={() => { setEdition(edition + 1); restart.current(); }}>{calm && !eaten ? "Let the termites in" : "Write it again"}</button>
        <span role="status">{eaten ? "This is how he found it. He had to start over, and so can you." : "The termites go for the commas first. After that they go wherever you point."}</span>
      </figcaption>
    </figure>
  );
}
