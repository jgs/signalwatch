// Pictures drawn in the browser: the words on the wall, the palm outside, the laptop and the photograph pinned to the map.
import { folios } from "@/lib/manuscript";
import { oval } from "@/lib/oval";

const sheet = (width: number, height: number) => {
  const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("This browser cannot draw on a canvas");
  return { canvas, pen };
};
const family = () => getComputedStyle(document.body).getPropertyValue("--font-fell") || "Georgia, serif";

/** The title, to be painted on the plaster, with the place where it starts and the size of its letters. */
export async function wallLetters() {
  const face = family(), { canvas, pen } = sheet(1400, 560), left = 24, baseline = 214;
  await document.fonts.load(`100px ${face}`, "Old manuscripts, read with AI").catch(() => {});
  pen.fillStyle = "#fff"; pen.textBaseline = "alphabetic"; pen.font = `200px ${face}`;
  const size = 200 * 1340 / pen.measureText("Old manuscripts,").width;
  pen.font = `${size}px ${face}`;
  pen.fillText("Old manuscripts,", left, baseline); pen.fillText("read with AI", left, baseline + size * .96);
  return { canvas, left, baseline, size };
}

/** The dark shape of a palm. */
export function palm() {
  const { canvas, pen } = sheet(640, 960), crown = [312, 330] as const;
  pen.fillStyle = pen.strokeStyle = "#000"; pen.lineCap = "round";
  pen.beginPath(); pen.moveTo(334, 960); pen.quadraticCurveTo(352, 620, crown[0] - 9, crown[1]); pen.lineTo(crown[0] + 9, crown[1]); pen.quadraticCurveTo(384, 620, 372, 960); pen.fill();
  for (let ring = 0; ring < 26; ring++) { const k = ring / 26; pen.lineWidth = 3; pen.beginPath(); pen.moveTo(crown[0] - 14 + 42 * Math.sin(k * 1.8) * k ** .5 * .9, crown[1] + 24 + k * 590); pen.lineTo(crown[0] + 14 + 56 * Math.sin(k * 1.8) * k ** .5, crown[1] + 20 + k * 590); pen.stroke(); }
  const fronds: readonly (readonly [number, number, number])[] = [[-300, -40, 90], [-268, -150, 40], [-196, -250, 0], [-70, -304, -10], [80, -300, -20], [206, -236, 0], [286, -120, 50], [308, 10, 100], [250, 130, 130], [-256, 110, 120], [-150, 190, 130], [150, 214, 130]];
  for (const [x, y, sag] of fronds) {
    const bend = (k: number) => [crown[0] + x * k, crown[1] + (y - sag) * k + sag * 2 * k * k - 46 * Math.sin(k * Math.PI)] as const;
    pen.lineWidth = 6; pen.beginPath(); pen.moveTo(...crown); for (let k = .05; k <= 1; k += .05) pen.lineTo(...bend(k)); pen.stroke();
    for (let k = .10; k < 1; k += .021) {
      const [px, py] = bend(k), [qx, qy] = bend(k + .02), turn = Math.atan2(qy - py, qx - px), long = 78 * Math.sin(Math.min(k * 1.25 + .12, 1) * Math.PI * .86) + 10;
      for (const side of [-1, 1]) {
        const angle = turn + side * (.75 + .25 * Math.sin(k * 41 + x)), tipX = px + Math.cos(angle) * long, tipY = py + Math.sin(angle) * long + long * .42;
        pen.lineWidth = 5.4; pen.beginPath(); pen.moveTo(px, py); pen.quadraticCurveTo((px + tipX) / 2, (py + tipY) / 2 - 5, tipX, tipY); pen.stroke();
      }
    }
  }
  return canvas;
}

/** The laptop reads the notebook: a line of old Spanish, and its English version being typed under it. */
export class Laptop {
  readonly canvas: HTMLCanvasElement;
  private readonly pen: CanvasRenderingContext2D;
  private readonly lines = folios[0].lines.map(line => [line[4], line[5]] as const);
  private last = "";
  constructor() { const { canvas, pen } = sheet(768, 512); this.canvas = canvas; this.pen = pen; }
  /** Returns true when the picture has changed. */
  draw(time: number) {
    const pace = 26, pause = 34;
    let left = Math.floor(time * pace), row = 0;
    for (;;) { const long = this.lines[row % this.lines.length][1].length + pause; if (left < long) break; left -= long; row++; }
    const blink = Math.floor(time * 1.7) % 2, state = `${row}-${left}-${blink}`;
    if (state === this.last) return false;
    this.last = state;
    const { pen } = this, face = family();
    pen.fillStyle = "#0b1b63"; pen.fillRect(0, 0, 768, 512);
    pen.fillStyle = "#1c3bdb"; pen.fillRect(0, 0, 768, 58);
    pen.fillStyle = "#fff"; pen.textBaseline = "alphabetic"; pen.font = `30px ${face}`; pen.fillText("A 331/144, folio 162v", 34, 39);
    for (let back = 0; back < 4; back++) {
      const index = row - back, y = 452 - back * 116;
      if (index < 0) break;
      const [es, en] = this.lines[index % this.lines.length], typed = back ? en : en.slice(0, left);
      pen.globalAlpha = back ? .62 - back * .12 : 1;
      pen.fillStyle = "#cfd8ff"; pen.font = `italic 33px ${face}`; pen.fillText(es, 34, y - 42, 700);
      pen.fillStyle = "#ffe14d"; pen.font = `38px ${face}`; pen.fillText(typed, 34, y, 700);
      if (!back && (blink || left < en.length)) pen.fillRect(38 + Math.min(pen.measureText(typed).width, 700), y - 29, 15, 35);
    }
    pen.globalAlpha = 1;
    return true;
  }
}

/** The aerial photograph, with the outline of the oval drawn as far as `shown` says. */
export class Photo {
  readonly canvas: HTMLCanvasElement;
  private readonly pen: CanvasRenderingContext2D;
  private readonly rings: { path: Path2D; long: number }[];
  private last = -1;
  constructor(private readonly print: HTMLImageElement) {
    const { canvas, pen } = sheet(print.naturalWidth, print.naturalHeight); this.canvas = canvas; this.pen = pen;
    this.rings = oval.map(d => {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path"); line.setAttribute("d", d);
      return { path: new Path2D(d), long: line.getTotalLength() };
    });
  }
  draw(shown: number) {
    if (Math.abs(shown - this.last) < .002) return false;
    this.last = shown;
    const { pen } = this;
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(this.print, 0, 0);
    // The picture takes the 500 pixels inside the white border.
    pen.setTransform(.5, 0, 0, .5, 30, 30); pen.strokeStyle = "#ffe14d"; pen.lineWidth = 11; pen.lineCap = "round";
    if (shown > 0) for (const { path, long } of this.rings) { pen.setLineDash([long * shown, long]); pen.stroke(path); }
    return true;
  }
}
