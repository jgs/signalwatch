"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Clip } from "./clip";

/** The page of the printed book, which opens where the manuscript has the scene that is missing from it. */
export function Seam() {
  const [printed, setPrinted] = useState(false);
  const [height, setHeight] = useState(0);
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scene.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="rx-seam" data-printed={printed} style={{ "--scene": `${height}px` } as CSSProperties}>
      <div className="rx-bar" role="group" aria-label="Version of the text">
        <button type="button" aria-pressed={!printed} onClick={() => setPrinted(false)}>Manuscript, 1620</button>
        <button type="button" aria-pressed={printed} onClick={() => setPrinted(true)}>Printed book, 1678 to 1697</button>
      </div>
      <div className="rx-seam-page">
        <div className="rx-seam-before"><i aria-hidden="true" /><i aria-hidden="true" /><p>…to reach the end that is near.</p></div>
        <div ref={scene} className="rx-seam-scene" aria-hidden={printed}>
          <img className="rx-seam-ojo" src="/research/marchena-ojo.webp" width={212} height={225} alt="An asterisk and the word “ojo”, written in the margin" loading="lazy" />
          <p>“There they told me to say Mass at an altar.” <span lang="es">Alli me dixeron que dixera missa en un altar</span></p>
          <p>She tells the abbess: “I say Mass.” <span lang="es">yo digo missa</span></p>
          <p>Someone says: “Nonsense of dreams.” <span lang="es">disparates de sueños</span></p>
          <p>A strong voice answers: “They are not nonsense, nor dreams. Peace and reason and truth.” <span lang="es">no son disparates ni sueños, paz y razon y uerdad</span></p>
          <Clip name="marchena-1620" size={[1050, 128]} marks={[[92, 11, 5.6, 34], [1.4, 49, 40.6, 34]]} alt="Handwritten lines: “bien puedes tu ser sacerdote deel pues yo soy quien te ordeno”" />
          <p className="rx-seam-key">“You can well be a priest of it, for I am the one who ordains you.”</p>
        </div>
        <div className="rx-seam-after">
          <h3>Chapter XVI</h3>
          <div>
            <p aria-hidden={printed}>“More was said to me, and I believe it was in <mark>the same dream</mark>, or at Mass…”</p>
            <p aria-hidden={!printed}>“My Lord said to me, and I believe it was in <mark>a dream</mark>, or at Mass…”</p>
          </div>
        </div>
        <p className="rx-seam-gap" aria-hidden={!printed}>The book jumps straight over some four handwritten pages, and “the same dream” becomes “a dream”.</p>
      </div>
      <figcaption>The printed page is a drawing. “It” is what the voice calls the sacrament of love. Someone wrote “ojo”, take note, beside the Mass.</figcaption>
    </figure>
  );
}
