"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { folios } from "@/lib/manuscript";

const languages = [["en", "English"], ["es", "Spanish"]] as const;
// Where the lens rests on each page: along the line that names the tall buildings, and the one that names Patime.
const rest = [{ line: 38, from: .48, to: .84, lift: 62 }, { line: 0, from: .3, to: .8, lift: -40 }];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function ReadingLens() {
  const [folio, setFolio] = useState(0);
  const [language, setLanguage] = useState<"en" | "es">("en");
  const stage = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const print = useRef<SVGSVGElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const target = useRef<{ x: number; y: number } | null>(null);
  const dragging = useRef(false);
  const page = folios[folio];

  useEffect(() => {
    const box = stage.current, paper = sheet.current, type = print.current, glass = ring.current;
    if (!box || !paper || !type || !glass) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.current = null;
    let frame = 0, visible = true, start = 0;
    let now: { x: number; y: number } | null = null;

    const tick = (time: number) => {
      if (!start) start = time;
      const width = box.clientWidth, height = box.clientHeight;
      if (!width) { if (visible) frame = requestAnimationFrame(tick); return; } // Its section is closed.
      const pageWidth = Math.max(width, 820), scale = pageWidth / page.width, pageHeight = page.height * scale;
      const radius = clamp(width * .2, 112, 168), marginX = Math.min(width * .3, 150), marginY = 110;
      const spareX = pageWidth - width, spareY = Math.max(0, pageHeight - height);
      let goal = target.current;
      if (!goal) {
        const place = rest[folio], [x0, y0, x1, y1] = page.lines[place.line];
        const sweep = still ? .75 : (1 - Math.cos((time - start) / 2600)) / 2;
        const along = place.from + (place.to - place.from) * sweep;
        const solve = (point: number, spare: number, size: number, margin: number) => {
          const k = spare / (size - 2 * margin), position = (point + k * margin) / (1 + k);
          return position > size - margin ? point - spare : position < margin ? point : position;
        };
        goal = { x: solve((x0 + (x1 - x0) * along) * scale, spareX, width, marginX), y: solve((y0 + (y1 - y0) * along) * scale - place.lift, spareY, height, marginY) };
      }
      const ease = still || !now ? 1 : .16;
      now = now ? { x: now.x + (goal.x - now.x) * ease, y: now.y + (goal.y - now.y) * ease } : { ...goal };
      const panX = clamp((now.x - marginX) / (width - 2 * marginX), 0, 1) * spareX;
      const panY = clamp((now.y - marginY) / (height - 2 * marginY), 0, 1) * spareY;
      paper.style.width = `${pageWidth}px`;
      paper.style.transform = `translate3d(${-panX}px, ${-panY}px, 0)`;
      type.style.clipPath = `circle(${radius}px at ${now.x + panX}px ${now.y + panY}px)`;
      glass.style.width = glass.style.height = `${radius * 2}px`;
      glass.style.transform = `translate3d(${now.x - radius}px, ${now.y - radius}px, 0)`;
      if (visible) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      const next = entry.isIntersecting;
      if (next && !visible) frame = requestAnimationFrame(tick);
      visible = next;
    });
    observer.observe(box);
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [folio, page]);

  const move = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const box = stage.current;
    if (!box || (event.pointerType !== "mouse" && event.type === "pointermove" && !dragging.current)) return;
    const rect = box.getBoundingClientRect();
    target.current = { x: clamp(event.clientX - rect.left, 0, rect.width), y: clamp(event.clientY - rect.top, 0, rect.height) };
  }, []);

  const nudge = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -28], ArrowDown: [0, 28] }[event.key];
    const box = stage.current, glass = ring.current;
    if (!step || !box || !glass) return;
    event.preventDefault();
    const rect = box.getBoundingClientRect(), lens = glass.getBoundingClientRect();
    const from = target.current ?? { x: lens.left + lens.width / 2 - rect.left, y: lens.top + lens.height / 2 - rect.top };
    target.current = { x: clamp(from.x + step[0], 0, rect.width), y: clamp(from.y + step[1], 0, rect.height) };
  };

  return (
    <div className="rx-reader">
      <div ref={stage} className="rx-stage" onPointerMove={move} onPointerDown={move}>
        <div ref={sheet} className="rx-sheet">
          <img src={page.src} width={page.width} height={page.height} alt={page.alt} fetchPriority="high" draggable={false} />
          <svg ref={print} viewBox={`0 0 ${page.width} ${page.height}`} aria-hidden="true">
            <rect width={page.width} height={page.height} />
            {page.lines.map(([x0, y0, x1, y1, es, en], index) => (
              <text key={index} transform={`translate(${x0} ${y0 + 9}) rotate(${(Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI).toFixed(2)})`}
                textLength={Math.round(Math.hypot(x1 - x0, y1 - y0))} lengthAdjust="spacingAndGlyphs"
                className={index === rest[folio].line ? "rx-key" : undefined}>{language === "en" ? en : es}</text>
            ))}
          </svg>
        </div>
        <div ref={ring} className="rx-ring" tabIndex={0} role="group" aria-label="Reading lens. Move it with the arrow keys. The full text is further down the page."
          onKeyDown={nudge}
          onPointerDown={event => { dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }} />
      </div>
      <div className="rx-reader-bar">
        <div role="group" aria-label="Page">{folios.map((item, index) => <button key={item.id} type="button" aria-pressed={folio === index} onClick={() => setFolio(index)}>Folio {item.id}</button>)}</div>
        <div role="group" aria-label="Lens language">{languages.map(([id, label]) => <button key={id} type="button" aria-pressed={language === id} onClick={() => setLanguage(id)}>{label}</button>)}</div>
      </div>
    </div>
  );
}
