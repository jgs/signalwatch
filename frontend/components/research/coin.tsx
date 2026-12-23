"use client";

import { useEffect, useRef } from "react";

// Height map for the relief: a beaded rim, the crescent of Mao and the rayed disc of Miiro.
function relief(size: number) {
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

export function Coin() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stop = () => {}, cancelled = false;
    const build = async () => {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (cancelled) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      element.append(renderer.domElement); element.dataset.ready = "true";
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, .1, 20);
      camera.position.z = 5.1;
      const room = new THREE.PMREMGenerator(renderer), environment = room.fromScene(new RoomEnvironment(), .03).texture;
      scene.environment = environment; scene.environmentIntensity = .8;
      const lamp = new THREE.DirectionalLight("#fff3d6", 3.4); lamp.position.set(-3, 3.2, 2.2); scene.add(lamp);
      const height = new THREE.CanvasTexture(relief(1024));
      height.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const gold = { color: "#edb544", metalness: 1, roughness: .34 };
      const face = new THREE.MeshStandardMaterial({ ...gold, bumpMap: height, bumpScale: 9, displacementMap: height, displacementScale: .055 });
      const edge = new THREE.MeshStandardMaterial(gold);
      const coin = new THREE.Group();
      for (const side of [0, 1]) {
        const disc = new THREE.Mesh(new THREE.RingGeometry(0.0001, 1, 128, 96), face);
        disc.position.z = side ? -.05 : .05; disc.rotation.y = side ? Math.PI : 0; coin.add(disc);
      }
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .15, 128, 1, true), edge); rim.rotation.x = Math.PI / 2; coin.add(rim);
      scene.add(coin);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let frame = 0, visible = false, held = false, spin = -.45, tilt = .16, speed = 0, lastX = 0, lastY = 0;
      const size = () => { const width = element.clientWidth; if (width) { renderer.setSize(width, width); draw(0); } };
      const draw = (time: number) => {
        if (!held) { spin += speed; speed *= .95; tilt += (.16 - tilt) * .03; }
        coin.rotation.set(tilt, spin + (still || held ? 0 : Math.sin(time / 1900) * .32), 0);
        renderer.render(scene, camera);
      };
      const loop = (time: number) => { draw(time); if (visible) frame = requestAnimationFrame(loop); };
      const down = (event: globalThis.PointerEvent) => { held = true; lastX = event.clientX; lastY = event.clientY; element.setPointerCapture(event.pointerId); };
      const drag = (event: globalThis.PointerEvent) => {
        if (!held) return;
        speed = (event.clientX - lastX) * .008; spin += speed; tilt = Math.max(-.7, Math.min(.7, tilt + (event.clientY - lastY) * .006));
        lastX = event.clientX; lastY = event.clientY;
      };
      const up = () => { held = false; };
      element.addEventListener("pointerdown", down); element.addEventListener("pointermove", drag);
      element.addEventListener("pointerup", up); element.addEventListener("pointercancel", up);
      const resize = new ResizeObserver(size); resize.observe(element);
      const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; cancelAnimationFrame(frame); if (visible) frame = requestAnimationFrame(loop); });
      watch.observe(element);
      stop = () => {
        cancelAnimationFrame(frame); resize.disconnect(); watch.disconnect();
        element.removeEventListener("pointerdown", down); element.removeEventListener("pointermove", drag);
        element.removeEventListener("pointerup", up); element.removeEventListener("pointercancel", up);
        coin.traverse(item => { if (item instanceof THREE.Mesh) item.geometry.dispose(); });
        face.dispose(); edge.dispose(); height.dispose(); environment.dispose(); room.dispose(); renderer.dispose(); renderer.domElement.remove();
      };
    };
    // Load the 3D library only when the coin is about to be seen.
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { near.disconnect(); void build(); } }, { rootMargin: "600px" });
    near.observe(element);
    return () => { cancelled = true; near.disconnect(); stop(); };
  }, []);
  return <div ref={host} className="rx-coin" role="img" aria-label="A gold coin drawn for this page, with a crescent moon and a rayed sun. Drag to turn it." />;
}
