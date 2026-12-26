/** Height map for the drawn coin: a beaded rim, the crescent of Mao and the rayed disc of Miiro. */
export function relief(size: number) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d"); if (!pen) return canvas;
  const u = size / 260;
  pen.fillStyle = "#383838"; pen.fillRect(0, 0, size, size);
  pen.translate(size / 2, size / 2); pen.scale(u, u);
  pen.filter = `blur(${u * .9}px)`;
  pen.fillStyle = pen.strokeStyle = "#fff"; pen.lineCap = "round";
  pen.lineWidth = 6; pen.beginPath(); pen.arc(0, 0, 124, 0, Math.PI * 2); pen.stroke();
  for (let index = 0; index < 72; index++) {
    const angle = index / 72 * Math.PI * 2;
    pen.beginPath(); pen.arc(Math.cos(angle) * 110, Math.sin(angle) * 110, 3.1, 0, Math.PI * 2); pen.fill();
  }
  pen.fill(new Path2D("M-36 -50A52 52 0 1 0 -36 50A61 61 0 0 1 -36 -50Z"));
  pen.save(); pen.translate(42, 0);
  pen.beginPath(); pen.arc(0, 0, 25, 0, Math.PI * 2); pen.fill();
  for (let index = 0; index < 24; index++) {
    pen.save(); pen.rotate(index / 24 * Math.PI * 2);
    pen.lineWidth = index % 2 ? 2.4 : 3.6; pen.beginPath(); pen.moveTo(0, -32); pen.lineTo(0, index % 2 ? -39 : -48); pen.stroke(); pen.restore();
  }
  pen.restore();
  return canvas;
}
