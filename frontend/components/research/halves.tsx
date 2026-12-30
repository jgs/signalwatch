"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { act } from "./act";

/** The archive photograph and the painting, one over the other. The line between them can be dragged. */
export function Halves() {
  const view = useRef<HTMLDivElement>(null), [at, setAt] = useState(52), [touched, setTouched] = useState(false);
  useEffect(() => { act("linz", at / 100); }, [at]);
  // The first time it comes into view, the line crosses the painting once to show that it moves.
  useEffect(() => {
    if (!view.current || touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      const from = performance.now() + 350;
      frame = requestAnimationFrame(function step(now) {
        const t = Math.min(1, Math.max(0, (now - from) / 2600));
        setAt(52 + 34 * Math.sin(t * Math.PI * 2) * (1 - t * .35));
        if (t < 1) frame = requestAnimationFrame(step);
      });
    }, { threshold: .55 });
    watch.observe(view.current);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [touched]);
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId); else if (!event.buttons) return;
    const box = event.currentTarget.getBoundingClientRect();
    setTouched(true); setAt(Math.min(100, Math.max(0, (event.clientX - box.left) / box.width * 100)));
  };
  return (
    <figure className="rx-halves" style={{ "--at": `${at}%` } as CSSProperties}>
      <div className="rx-halves-frame"><div ref={view} className="rx-halves-view" onPointerDown={follow} onPointerMove={follow}>
        <img src="/research/linz-1940.webp" alt="Black and white photograph: an old woman with a turban and a stick talks to a naked young woman seated among trees, with fruit at their feet" width={1040} height={1287} loading="lazy" draggable={false} />
        <img src="/research/linz-madrid.webp" alt="The same scene in colour, line for line" width={1040} height={1287} loading="lazy" draggable={false} />
        <span data-off={at < 24}>Linz files</span><span data-off={at > 80}>Madrid</span>
        <i aria-hidden="true" />
        <input type="range" min={0} max={100} step={.5} value={at} aria-label="Where the photograph ends and the painting begins" onKeyDown={() => setTouched(true)} onChange={event => { setTouched(true); setAt(Number(event.target.value)); }} />
      </div></div>
      <figcaption>On the left, the photograph in the German files of the museum planned in Linz. On the right, the panel in Madrid. Drag the line. Of 2,107 details that look alike, 1,842 fall in the same place, less than a millimetre apart.</figcaption>
    </figure>
  );
}
