import * as THREE from "three";
import { relief } from "@/lib/relief";
import { Laptop, palm, Photo, wallLetters } from "./drawn";
import { insist } from "./insist";
import { loadImage, loadJson, loadModels, type Model } from "./load";
import { spots, toys, type Spot } from "./objects";
import * as glsl from "./shaders";
import { surfaces } from "./surfaces";

export type RoomEvents = {
  /** How much has been loaded, from 0 to 1. */
  progress(share: number): void;
  /** The pointer is over this object, or over none. */
  over(name: string | null): void;
  /** Someone has started to drag the room. */
  grab(): void;
  /** An object has been touched. Null means that the touch fell on nothing. */
  pick(name: string | null): void;
  /** The browser has taken the 3D away. */
  lost(): void;
};
export type Room = {
  /** Switches the lamps on. */
  wake(atOnce?: boolean): void;
  /** Goes to an object, or back to the whole room. */
  look(find: string | null, atOnce?: boolean): void;
  /** Lights up an object from outside, for example from the row of years. */
  hint(name: string | null): void;
  /** The pixels at the right and at the bottom that something else covers. */
  covered(right: number, bottom: number): void;
  /** Where the words painted on the wall start in the picture and how large they are, in pixels. */
  words(): { left: number; baseline: number; size: number };
  toggleLamp(): void;
  breakChair(broken: boolean): void;
  /** What the reader has done in the section of a find, for its object to do the same. */
  act(find: string, value: number): void;
  stop(): void;
};

/** The groups of lamps: desk lamp, picture lights and ceiling, window, laptop. */
type Lights = Record<"L" | "G" | "W" | "P", { c: [number, number, number]; k: Record<"r" | "o", number> }>;
type Fall = { fps: number; frames: number; pieces: Record<string, number[]> };
type Touch = { name: string; group: THREE.Group; box: THREE.Box3; tag: THREE.Vector3; point: { value: number }; near: number };
type View = { position: THREE.Vector3; target: THREE.Vector3; fov: number; right: number; bottom: number };

const { clamp, lerp, degToRad, radToDeg } = THREE.MathUtils;
const uniform = <T,>(value: T) => ({ value });
/** Moves a value towards another at a speed that does not depend on the frame rate. */
const glide = (from: number, to: number, rate: number, step: number) => to + (from - to) * Math.exp(-rate * step);
const inOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
/** Like glide, but it starts as softly as it stops. */
const swing = (from: { at: number; speed: number }, to: number, rate: number, step: number) => { from.speed += (rate * rate * (to - from.at) - 2 * rate * from.speed) * step; return from.at += from.speed * step; };
const atlases = ["r", "o"] as const, lamps = ["L", "G", "W", "P"] as const;
const FALL_BACK = 2.2, FLIGHT = 1.5;

/** Joins the four groups of lamps of an atlas in the four channels of one texture. */
function joinLights(renderer: THREE.WebGLRenderer, images: HTMLImageElement[]) {
  const target = new THREE.WebGLRenderTarget(images[0].naturalWidth, images[0].naturalHeight, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 });
  const channels = images.map(image => {
    const texture = new THREE.Texture(image);
    texture.format = THREE.RedFormat; texture.generateMipmaps = false; texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true;
    return texture;
  });
  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
    uniforms: Object.fromEntries(channels.map((texture, index) => [`u${index}`, uniform(texture)])),
    vertexShader: "in vec3 position; out vec2 at; void main() { at = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: "precision highp float; uniform sampler2D u0, u1, u2, u3; in vec2 at; out vec4 color; void main() { color = vec4(texture(u0, at).r, texture(u1, at).r, texture(u2, at).r, texture(u3, at).r); }",
  });
  const plane = new THREE.PlaneGeometry(2, 2), scene = new THREE.Scene();
  scene.add(new THREE.Mesh(plane, material));
  renderer.setRenderTarget(target); renderer.render(scene, new THREE.Camera()); renderer.setRenderTarget(null);
  plane.dispose(); material.dispose(); channels.forEach(texture => texture.dispose());
  return target;
}

/** A panorama of the room, with softer and softer copies for the duller surfaces. */
function reflections(image: HTMLImageElement) {
  let width = image.naturalWidth, height = image.naturalHeight;
  const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  if (!pen) throw new Error("This browser cannot read the reflections");
  pen.drawImage(image, 0, 0);
  const pixels = pen.getImageData(0, 0, width, height).data, bright = Float32Array.from({ length: 256 }, (_, code) => 40 * (code / 255) ** 4);
  let level = new Float32Array(width * height * 3);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) for (let c = 0; c < 3; c++) level[((height - 1 - y) * width + x) * 3 + c] = bright[pixels[(y * width + x) * 4 + c]];
  const mipmaps: { data: Uint16Array; width: number; height: number }[] = [];
  for (;;) {
    const data = new Uint16Array(width * height * 4), one = THREE.DataUtils.toHalfFloat(1);
    for (let i = 0, count = width * height; i < count; i++) {
      for (let c = 0; c < 3; c++) data[i * 4 + c] = THREE.DataUtils.toHalfFloat(level[i * 3 + c]);
      data[i * 4 + 3] = one;
    }
    mipmaps.push({ data, width, height });
    if (height <= 3) break;
    // Half the size, with a soft filter that wraps around the sides.
    const w = width / 2, h = height / 2, across = new Float32Array(w * height * 3), next = new Float32Array(w * h * 3), weights = [.125, .375, .375, .125];
    for (let y = 0; y < height; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) {
      const from = (y * width + (x * 2 - 1 + k + width) % width) * 3;
      for (let c = 0; c < 3; c++) across[(y * w + x) * 3 + c] += level[from + c] * weights[k];
    }
    for (let y = 0; y < h; y++) for (let k = 0; k < 4; k++) {
      const row = clamp(y * 2 - 1 + k, 0, height - 1) * w * 3;
      for (let i = 0; i < w * 3; i++) next[y * w * 3 + i] += across[row + i] * weights[k];
    }
    level = next; width = w; height = h;
  }
  const texture = new THREE.DataTexture(mipmaps[0].data, mipmaps[0].width, mipmaps[0].height, THREE.RGBAFormat, THREE.HalfFloatType);
  texture.mipmaps = mipmaps as unknown as THREE.DataTexture["mipmaps"];
  texture.wrapS = THREE.RepeatWrapping; texture.magFilter = THREE.LinearFilter; texture.minFilter = THREE.LinearMipmapLinearFilter; texture.needsUpdate = true;
  return texture;
}

/** Square cards that the shaders turn towards the camera. */
function cards(list: readonly { at: readonly [number, number, number]; size: readonly [number, number]; tint?: readonly [number, number, number]; lamp?: number }[]) {
  const geometry = new THREE.BufferGeometry(), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const all = list.flatMap(card => corners.map(corner => ({ ...card, corner })));
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(all.flatMap(({ corner }) => [corner[0], corner[1], 0]), 3));
  geometry.setAttribute("center", new THREE.Float32BufferAttribute(all.flatMap(({ at }) => [...at]), 3));
  geometry.setAttribute("size", new THREE.Float32BufferAttribute(all.flatMap(({ size }) => [...size]), 2));
  geometry.setAttribute("tint", new THREE.Float32BufferAttribute(all.flatMap(({ tint = [1, 1, 1], lamp = 0 }) => [...tint, lamp]), 4));
  geometry.setIndex(list.flatMap((_, index) => [0, 1, 2, 0, 2, 3].map(corner => corner + index * 4)));
  return geometry;
}

/** Where a point of the back wall, given in metres, falls in the picture of the lights. */
function plaster(model: Model, x: number, y: number) {
  const wall = model.shapes.find(shape => shape.surface === "wall");
  if (!wall) return null;
  const at = (vertex: number, axis: number) => model.corner[axis] + wall.position[vertex * 4 + axis] / 65535 * model.size;
  for (let i = 0; i < wall.index.length; i += 3) {
    const [a, b, c] = [wall.index[i], wall.index[i + 1], wall.index[i + 2]];
    if ([a, b, c].some(vertex => Math.abs(at(vertex, 2)) > .003)) continue;
    const ax = at(a, 0), ay = at(a, 1), bx = at(b, 0) - ax, by = at(b, 1) - ay, cx = at(c, 0) - ax, cy = at(c, 1) - ay, area = bx * cy - by * cx;
    if (Math.abs(area) < 1e-6) continue;
    const s = ((x - ax) * cy - (y - ay) * cx) / area, t = ((y - ay) * bx - (x - ax) * by) / area;
    if (s < 0 || t < 0 || s + t > 1) continue;
    const u = [a, b, c].map(vertex => new THREE.Vector2(wall.light[vertex * 2] / 65535, wall.light[vertex * 2 + 1] / 65535));
    const eb = u[1].clone().sub(u[0]), ec = u[2].clone().sub(u[0]);
    const alongX = eb.clone().multiplyScalar(cy / area).addScaledVector(ec, -by / area), alongY = eb.multiplyScalar(-cx / area).addScaledVector(ec, bx / area);
    return { across: new THREE.Vector4(alongX.x, alongX.y, alongY.x, alongY.y), corner: u[0].addScaledVector(alongX, -ax).addScaledVector(alongY, -ay) };
  }
  return null;
}

export async function createRoom(canvas: HTMLCanvasElement, tag: HTMLElement, events: RoomEvents, signal: AbortSignal): Promise<Room> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor("#050b0d");
  const trash: { dispose(): void }[] = [renderer];
  const keep = <T extends { dispose(): void }>(thing: T) => { trash.push(thing); return thing; };
  const clean = () => { for (const thing of trash.reverse()) thing.dispose(); renderer.forceContextLoss(); };

  // Everything travels at once. The pictures of the lights go first because they are the largest.
  const pictures = [...new Set(Object.values(surfaces).flatMap(surface => [surface.map ?? [], surface.over ?? []].flat()))];
  let arrived = 0;
  const total = pictures.length + 12 + 2 + 5;
  const get = <T,>(load: () => Promise<T>) => insist(load).then(value => { events.progress(++arrived / total); return value; });
  const loading = Promise.all([
    get(loadModels), get(() => loadJson<Lights>("light")), get(() => loadJson<Fall>("chair")), get(() => loadJson<number[]>("rigging")), get(wallLetters),
    Promise.all([...atlases, "fallen"].map(atlas => Promise.all(lamps.map(lamp => get(() => loadImage(`light-${atlas}-${lamp.toLowerCase()}`)))))),
    Promise.all(["warm", "cold"].map(half => get(() => loadImage(`reflections-${half}`)))),
    Promise.all(pictures.map(async name => [name, await get(() => loadImage(name))] as const)),
  ] as const);
  let loaded: Awaited<typeof loading>;
  try { loaded = await loading; signal.throwIfAborted(); } catch (reason) { clean(); throw reason; }
  const [models, light, fall, rigging, title, lightImages, mirrorImages, prints] = loaded;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .05, 14);
  const shared = {
    uTime: uniform(0), uWind: uniform(.3), uFlash: uniform(0), uStrike: uniform(new THREE.Vector2(-.3, .2)), uLevel: uniform(new THREE.Vector4()), uMirror: uniform(new THREE.Vector2()),
    uWarm: uniform(keep(reflections(mirrorImages[0]))), uCold: uniform(keep(reflections(mirrorImages[1]))), uTint: uniform(new THREE.Color(1, .84, .6)),
  };
  const lights = { r: uniform(keep(joinLights(renderer, lightImages[0])).texture), o: uniform(keep(joinLights(renderer, lightImages[1])).texture) };
  /** How the light of the wall and the floor changes once the chair lies in pieces. */
  const fallen = { uFallen: uniform(keep(joinLights(renderer, lightImages[2])).texture), uBroken: uniform(0) };
  const gains = { r: uniform(new THREE.Matrix4()), o: uniform(new THREE.Matrix4()) };

  const picture = (source: TexImageSource, options: { plain?: boolean; repeat?: boolean } = {}) => {
    const texture = keep(new THREE.Texture(source));
    if (!options.plain) texture.colorSpace = THREE.SRGBColorSpace;
    if (options.repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); texture.needsUpdate = true;
    return texture;
  };
  const print = Object.fromEntries(prints), textures = new Map<string, THREE.Texture>();
  const laptop = new Laptop(), photo = new Photo(print.photo);
  laptop.draw(0); photo.draw(0);
  const laptopTexture = picture(laptop.canvas, { repeat: true }), photoTexture = picture(photo.canvas, { repeat: true }), coinRelief = picture(relief(1024), { plain: true, repeat: true });
  for (const [name, image] of prints) textures.set(name, name === "photo" ? photoTexture : picture(image, { repeat: true, plain: name === "stone-letters" }));

  // Lamps that shine by themselves, with the lamp group that feeds them.
  const glows: { value: { value: THREE.Color }; color: THREE.Color; lamp: number }[] = [];
  const shining: Record<string, readonly [number, number, number, number]> = { shade: [.004, .085, .036, 0], shade_inside: [2.6, 2.05, 1.2, 0], bulb: [9, 6.6, 3.6, 0], lantern: [2.6, 1.5, .5, 1], screen: [.95, 1.05, 1.25, 3] };
  const still = uniform(0), raw = { glslVersion: THREE.GLSL3 } as const;
  /** What is drawn over the painting, the stone and the leaf of the codex, from 0 to 1, and how low the light falls on the stone. */
  const drawn: Record<string, { value: number }> = { painting: uniform(0), stone: uniform(0), codex_leaf: uniform(0) }, rake = uniform(1);
  const drawings: Record<string, string> = { painting: "PAINTING", stone: "CARVED", codex_leaf: "PENCIL" };

  const solid = (name: string, atlas: "r" | "o", repeat: number, point: { value: number }) => {
    const surface = surfaces[name];
    if (!surface) throw new Error(`Nobody has said what ${name} is made of`);
    const uniforms: Record<string, { value: unknown }> = {
      ...shared, uLight: lights[atlas], uGain: gains[atlas], uRepeat: uniform(repeat), uPoint: point,
      uColor: uniform(new THREE.Color(surface.color)), uGlow: uniform(new THREE.Color(0, 0, 0)), uRough: uniform(surface.rough), uMetal: uniform(surface.metal ?? 0),
      uBlur: uniform(clamp(7.3 + 2 * Math.log2(surface.rough), 0, 7)), uPolish: uniform(new THREE.Vector4(1 - surface.rough, .0425 - .0275 * surface.rough, 1.04 - .572 * surface.rough, .022 * surface.rough - .04)),
    };
    const defines: Record<string, string> = {};
    if (atlas === "r") { defines.ROOM = ""; Object.assign(uniforms, fallen); }
    if (surface.map) { defines.PICTURE = ""; uniforms.uPicture = uniform(textures.get(surface.map)); }
    if (surface.over) { defines.OVER = ""; uniforms.uOver = uniform(textures.get(surface.over)); }
    if (drawings[name]) { defines.DRAWN = defines[drawings[name]] = ""; uniforms.uDrawn = drawn[name]; uniforms.uRake = rake; }
    if (surface.both) defines.BOTH = "";
    if (name === "screen") { defines.PICTURE = defines.SCREEN = ""; uniforms.uPicture = uniform(laptopTexture); }
    if (name === "curtain") defines.CURTAIN = "";
    if (name === "flag" || name === "pink") defines.FLAG = "";
    if (name === "coin_gold") { defines.RELIEF = ""; uniforms.uRelief = uniform(coinRelief); }
    if (shining[name]) { const [r, g, b, lamp] = shining[name]; glows.push({ value: uniforms.uGlow as { value: THREE.Color }, color: new THREE.Color(r, g, b), lamp }); }
    return keep(new THREE.RawShaderMaterial({ ...raw, uniforms, defines, side: surface.both ? THREE.DoubleSide : THREE.FrontSide, vertexShader: glsl.solidVertex, fragmentShader: glsl.solidFragment }));
  };

  const touches: Touch[] = [], nodes = new Map<string, THREE.Object3D>(), rest = new Map<string, { position: THREE.Vector3; turn: THREE.Quaternion }>(), groups = new Map<string, THREE.Group>();
  const known = [...spots.flatMap(spot => spot.parts.map(part => [part, spot.find] as const)), ...Object.values(toys).map(toy => [toy, toy] as const)];
  for (const model of models) {
    const key = model.name.split("__")[0];
    let group = groups.get(key), touch = touches.find(item => item.group === group);
    if (!group) {
      group = new THREE.Group(); groups.set(key, group); scene.add(group);
      const name = known.find(([part]) => part === key)?.[1];
      if (name) { touch = { name, group, box: new THREE.Box3(), tag: new THREE.Vector3(), point: uniform(0), near: 0 }; touches.push(touch); }
    }
    const node = new THREE.Group();
    new THREE.Matrix4().fromArray(model.matrix).decompose(node.position, node.quaternion, node.scale);
    for (const shape of model.shapes) {
      const geometry = keep(new THREE.BufferGeometry());
      geometry.setAttribute("position", new THREE.BufferAttribute(shape.position, 4, true)); geometry.setAttribute("normal", new THREE.BufferAttribute(shape.normal, 4, true));
      geometry.setAttribute("uv", new THREE.BufferAttribute(shape.uv, 2, true)); geometry.setAttribute("uv1", new THREE.BufferAttribute(shape.light, 2, true));
      geometry.setIndex(new THREE.BufferAttribute(shape.position.length / 4 > 65535 ? shape.index : new Uint16Array(shape.index), 1));
      const material = shape.surface === "outside" ? keep(new THREE.RawShaderMaterial({ ...raw, uniforms: { ...shared, uRepeat: uniform(1) }, vertexShader: glsl.solidVertex, fragmentShader: glsl.stormFragment }))
        : shape.surface === "glass" ? keep(new THREE.RawShaderMaterial({ ...raw, uniforms: { ...shared, uRepeat: uniform(1) }, vertexShader: glsl.solidVertex, fragmentShader: glsl.glassFragment, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))
          : solid(shape.surface, model.atlas, shape.repeat, touch?.point ?? still);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.fromArray(model.corner); mesh.scale.setScalar(model.size);
      // The room goes after what stands in front of it, so that nobody works out a wall that will be covered.
      mesh.renderOrder = shape.surface === "glass" ? 2 : model.atlas === "r" ? 1 : 0;
      node.add(mesh);
    }
    // The view outside is much wider than the window, so it must not answer to the pointer.
    (model.name === "window__outside" ? scene : group).add(node);
    nodes.set(model.name, node); rest.set(model.name, { position: node.position.clone(), turn: node.quaternion.clone() });
  }
  const node = (name: string) => { const found = nodes.get(name); if (!found) throw new Error(`${name} is not in the room`); return found; };
  const home = (name: string) => rest.get(name)!;

  const glow = (geometry: THREE.BufferGeometry, vertexShader: string, fragmentShader: string, uniforms: Record<string, { value: unknown }> = {}) => {
    const mesh = new THREE.Mesh(keep(geometry), keep(new THREE.RawShaderMaterial({ ...raw, uniforms: { ...shared, ...uniforms }, vertexShader, fragmentShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    mesh.frustumCulled = false; mesh.renderOrder = 5; scene.add(mesh);
    return mesh;
  };
  glow(cards([
    { at: [.42, 1.17, .33], size: [.34, .26], tint: [.40, .25, .11], lamp: 0 }, { at: [.42, 1.20, .33], size: [.24, .15], tint: [.03, .20, .09], lamp: 0 },
    { at: [1.69, 2.405, .20], size: [.36, .16], tint: [.36, .26, .15], lamp: 1 }, { at: [.905, 2.405, .20], size: [.32, .16], tint: [.36, .26, .15], lamp: 1 }, { at: [-.06, 2.615, .26], size: [.44, .18], tint: [.36, .26, .15], lamp: 1 },
    { at: [-.41, .94, .30], size: [.30, .21], tint: [.02, .035, .10], lamp: 3 },
  ]), glsl.haloVertex, glsl.haloFragment);
  glow(cards([{ at: [-.145, .985, .455], size: [.038, .085] }]), glsl.haloVertex, glsl.steamFragment);

  const chance = (seed: number) => { const value = Math.sin(seed * 12.9898) * 43758.5453; return value - Math.floor(value); };
  const dust = new THREE.BufferGeometry(), specks = 130;
  dust.setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: specks }, (_, i) => i % 3 ? [.42 + (chance(i) - .5) * 1.3, 1 + chance(i + .3) * 1.5, .25 + chance(i + .6) * .9] : [-1.4 + (chance(i) - .5) * 1.1, 1 + chance(i + .3) * 1.5, .15 + chance(i + .6)]).flat(), 3));
  dust.setAttribute("seed", new THREE.Float32BufferAttribute(Array.from({ length: specks }, (_, i) => chance(i + .9)), 1));
  const dustSize = uniform(1), motes = new THREE.Points(keep(dust), keep(new THREE.RawShaderMaterial({ ...raw, uniforms: { ...shared, uSize: dustSize }, vertexShader: glsl.dustVertex, fragmentShader: glsl.dustFragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  motes.frustumCulled = false; motes.renderOrder = 6; scene.add(motes);

  // The words on the plaster, between the shelf and the desk.
  const lettering = { x: -.355, y: 1.325, width: .84 }, letterHeight = lettering.width * title.canvas.height / title.canvas.width;
  const spot = plaster(models.find(model => model.name === "room__fixed")!, lettering.x, lettering.y), shown = uniform(0);
  if (spot) {
    const geometry = keep(new THREE.PlaneGeometry(lettering.width, letterHeight));
    const words = new THREE.Mesh(geometry, keep(new THREE.RawShaderMaterial({ ...raw, transparent: true, depthWrite: false, vertexShader: glsl.solidVertex, fragmentShader: glsl.letterFragment,
      uniforms: { ...shared, uRepeat: uniform(1), uPicture: uniform(picture(title.canvas, { plain: true })), uLight: lights.r, uGain: gains.r, uAcross: uniform(spot.across), uCorner: uniform(spot.corner), uShow: shown } })));
    words.position.set(lettering.x, lettering.y, .002); words.renderOrder = 1; scene.add(words);
  }

  // The booklet and the bracelets leave their place, so their shadows go with them.
  const shadow = (size: readonly [number, number], solid: readonly [number, number], flat: boolean) => {
    const dark = uniform(0), mesh = new THREE.Mesh(keep(new THREE.PlaneGeometry(...size)), keep(new THREE.RawShaderMaterial({ ...raw, uniforms: { uSolid: uniform(new THREE.Vector2(...solid)), uDark: dark }, vertexShader: glsl.shadowVertex, fragmentShader: glsl.shadowFragment, transparent: true, depthWrite: false })));
    if (flat) mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = 1; scene.add(mesh);
    return { mesh, dark };
  };
  const onWall = shadow([.24, .27], [.50, .62], false), onShelf = shadow([.20, .11], [.66, .30], true), onDesk = [shadow([.096, .096], [.60, 0], true), shadow([.090, .090], [.60, 0], true)];

  const palmTexture = picture(palm(), { plain: true });
  for (const [x, y, z, width] of [[-1.30, 1.62, -.80, .86], [-1.92, 1.42, -.98, .62]]) {
    const tree = new THREE.Mesh(keep(new THREE.PlaneGeometry(width, width * 1.5, 1, 14)), keep(new THREE.RawShaderMaterial({ ...raw, uniforms: { ...shared, uPicture: uniform(palmTexture) }, vertexShader: glsl.palmVertex, fragmentShader: glsl.palmFragment, transparent: true, depthWrite: false })));
    tree.position.set(x, y, z); tree.renderOrder = 1; tree.frustumCulled = false; scene.add(tree);
  }

  // The ropes of the ship. They come in tenths of a millimetre, already in place, and sail with the hull.
  const hull = node("ship__hull"), ropes = keep(new THREE.BufferGeometry()), rope = uniform(new THREE.Color());
  ropes.setAttribute("position", new THREE.Float32BufferAttribute(rigging.map(value => value / 1e4), 3));
  hull.updateMatrix(); ropes.applyMatrix4(hull.matrix.clone().invert());
  hull.add(new THREE.LineSegments(ropes, keep(new THREE.RawShaderMaterial({ ...raw, uniforms: { uRope: rope }, vertexShader: "uniform mat4 modelViewMatrix, projectionMatrix; in vec3 position; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "precision highp float; uniform vec3 uRope; out vec4 color; void main() { color = vec4(uRope, 1.); }" }))));

  const featherAge = uniform(-1), feathers = (() => {
    const outline = [[-.5, 0], [-.2, .16], [.25, .13], [.5, 0], [.25, -.13], [-.2, -.16]], each = 64, position: number[] = [], seed: number[] = [], index: number[] = [];
    for (let i = 0; i < each; i++) {
      for (const [x, z] of outline) { position.push(x * .055, Math.abs(z) * .02, z * .055); seed.push(chance(i + 1), chance(i * 1.7 + 2), chance(i * 2.3 + 5), chance(i * 3.1 + 7)); }
      for (let k = 1; k < outline.length - 1; k++) index.push(i * outline.length, i * outline.length + k, i * outline.length + k + 1);
    }
    const geometry = keep(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute("seed", new THREE.Float32BufferAttribute(seed, 4)); geometry.setIndex(index);
    const mesh = new THREE.Mesh(geometry, keep(new THREE.RawShaderMaterial({ ...raw, side: THREE.DoubleSide, uniforms: { ...shared, uAge: featherAge, uFrom: uniform(new THREE.Vector3(1.40, .56, .84)) }, vertexShader: glsl.featherVertex, fragmentShader: glsl.featherFragment })));
    mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
    return mesh;
  })();

  scene.updateMatrixWorld(true);
  for (const touch of touches) {
    touch.box.setFromObject(touch.group);
    if (touch.name === "storm") touch.box.min.z = Math.max(touch.box.min.z, -.3);
    touch.box.getCenter(touch.tag); touch.tag.y = touch.box.max.y;
    // The bracelets are so flat that it would be hard to point at them.
    if (touch.name === "latacunga") touch.box.expandByVector(new THREE.Vector3(.03, .035, .03));
  }
  const near = (name: string) => touches.find(touch => touch.name === name)?.near ?? 0;
  const touched = (name: string) => touches.find(touch => touch.name === name)?.point.value ?? 0;

  // ——— State ———
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 1, height = 1, ratio = Math.min(window.devicePixelRatio, 2), stopped = false, frame = 0, last = 0, time = 0;
  let focus: Spot | null = null, hovered: string | null = null, hinted: string | null = null, right = 0, bottom = 0;
  let awake = Infinity, lampOn = true, lampAt = 0, strikeAt = 4, flash = 0, cameraFlash = 0, broken = false, fallTime = 0, drumTurn = 0, coinTurn = 0, coinSpeed = 0, outline = 0, pan = 0, panTo = 0, zoom = 0, zoomTo = 0;
  const acts: Record<string, number> = {}, flight = { at: 0, speed: 0 }, gutter = new THREE.Vector3(0, .809, -.588), hinge = new THREE.Vector3(0, .0355, .010);
  let hourNow = 0, shock = 0, slid = 0, gone = 0;
  const level = new THREE.Vector4(0, 0, 1.5, 0), mouse = new THREE.Vector2(), leaning = new THREE.Vector2(), orbit = new THREE.Vector2(), orbitTo = new THREE.Vector2();
  const view: View = { position: new THREE.Vector3(0, 1.6, 5), target: new THREE.Vector3(0, 1.5, 0), fov: 35, right: 0, bottom: 0 }, from: View = { ...view, position: view.position.clone(), target: view.target.clone() }, goal: View = { ...view, position: view.position.clone(), target: view.target.clone() };
  let flying = 1, arc = 0;
  const turn = new THREE.Quaternion(), turn2 = new THREE.Quaternion(), euler = new THREE.Euler(), vector = new THREE.Vector3(), vector2 = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

  /** How far the room can be dragged sideways when the screen is too narrow to show it all. */
  const panLimit = () => { const half = Math.tan(degToRad(goal.fov) / 2) * goal.position.z * (width / height); return Math.max(0, 1.98 - half * .97); };
  const aim = () => {
    const aspect = width / height;
    if (!focus) {
      goal.fov = clamp(radToDeg(2 * Math.atan(.5612 / aspect)), 35, 49);
      const narrow = clamp((1.35 - aspect) / .75, 0, 1);
      goal.position.set(-.02 + pan, lerp(1.62, 1.56, narrow), lerp(4.15, 5, narrow)); goal.target.set(-.02 + pan, lerp(1.40, 1.50, narrow), 0);
      goal.position.lerp(vector.set(goal.target.x + mouse.x * .9, goal.target.y + mouse.y * .35, 0), zoom * .42); goal.target.x += mouse.x * zoom * .55; goal.target.y += mouse.y * zoom * .3;
      goal.right = goal.bottom = 0;
      return;
    }
    goal.fov = 35; goal.right = right; goal.bottom = bottom;
    const free = Math.min(width - right, (height - bottom) * 1.05) / height, far = focus.radius * 2 / (.84 * free * 2 * Math.tan(degToRad(35) / 2));
    goal.target.fromArray(focus.at); goal.position.fromArray(focus.from).normalize().multiplyScalar(far).add(goal.target);
    goal.position.y = Math.min(goal.position.y, 2.95);
  };
  const moveCamera = (step: number) => {
    aim();
    if (flying < 1) {
      flying = Math.min(1, flying + step / FLIGHT);
      const k = inOut(flying);
      view.position.lerpVectors(from.position, goal.position, k); view.position.z += Math.sin(Math.PI * k) * arc;
      view.target.lerpVectors(from.target, goal.target, k);
      for (const key of ["fov", "right", "bottom"] as const) view[key] = lerp(from[key], goal[key], k);
    } else {
      view.position.copy(goal.position); view.target.copy(goal.target);
      for (const key of ["fov", "right", "bottom"] as const) view[key] = glide(view[key], goal[key], 9, step);
    }
    const lean = calm ? 0 : focus ? .10 : .035;
    leaning.set(glide(leaning.x, mouse.x * lean, 4, step), glide(leaning.y, mouse.y * lean * .6, 4, step));
    orbit.set(glide(orbit.x, orbitTo.x, 7, step), glide(orbit.y, orbitTo.y, 7, step));
    // Turns around what is being looked at.
    vector.subVectors(view.position, view.target);
    const reach = vector.length(), yaw = Math.atan2(vector.x, vector.z) + leaning.x - orbit.x, pitch = clamp(Math.asin(vector.y / reach) - leaning.y + orbit.y, -.5, 1.35);
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(reach).add(view.target);
    if (shock > 0 && !calm) camera.position.add(vector.set(Math.sin(time * 43), Math.sin(time * 51 + 1), 0).multiplyScalar(.011 * shock * shock * reach));
    camera.position.y = clamp(camera.position.y, .25, 3); camera.lookAt(view.target);
    camera.fov = view.fov; camera.aspect = width / height;
    camera.setViewOffset(width, height, view.right / 2, view.bottom / 2, width, height);
  };

  const place = (name: string, move: THREE.Vector3 | null, spin: THREE.Quaternion | null, own = false) => {
    const item = node(name), base = home(name);
    item.position.copy(base.position); if (move) item.position.add(move);
    item.quaternion.copy(base.turn);
    if (spin) { if (own) item.quaternion.multiply(spin); else item.quaternion.premultiply(spin); }
  };
  const animate = (step: number) => {
    for (const touch of touches) {
      const wanted = focus?.find === touch.name ? 1 : 0;
      touch.near = glide(touch.near, wanted && flying > .45 ? 1 : 0, wanted ? 2.6 : 5, step);
      touch.point.value = glide(touch.point.value, focus ? (hovered === touch.name && !wanted ? .8 : 0) : hovered === touch.name || hinted === touch.name ? 1 : 0, 12, step);
    }
    // The ship rides an easy swell.
    const swell = calm ? 0 : .22 + .78 * Math.max(near("cartagena"), touched("cartagena"));
    turn.setFromEuler(euler.set(Math.sin(time * .95) * .055 * swell, 0, Math.sin(time * .7 + 1) * .026 * swell));
    vector.set(0, (Math.sin(time * .8 + 2) * .5 + .5) * .006 * swell, 0);
    for (const name of ["ship__hull", "ship__sails", "ship__flags"]) place(name, vector, turn, true);

    // The chair falls apart as it was simulated, and goes back together the same way.
    fallTime = clamp(fallTime + (broken ? 1 : -FALL_BACK) * (calm ? 99 : step), 0, (fall.frames - 1) / fall.fps);
    const shake = !broken && fallTime === 0 && !calm ? touched("lima") * .008 : 0, at = fallTime * fall.fps, first = Math.min(Math.floor(at), fall.frames - 2), part = at - first;
    for (const [name, path] of Object.entries(fall.pieces)) {
      const item = node(name), base = home(name), a = first * 7, b = a + 7;
      vector.set(lerp(path[a], path[b], part), lerp(path[a + 1], path[b + 1], part), lerp(path[a + 2], path[b + 2], part));
      turn.set(path[a + 3], path[a + 4], path[a + 5], path[a + 6]).slerp(turn2.set(path[b + 3], path[b + 4], path[b + 5], path[b + 6]), part);
      item.position.copy(base.position).applyQuaternion(turn).add(vector); item.quaternion.copy(turn).multiply(base.turn);
      if (shake) { item.position.x += Math.sin(time * 31 + path.length + item.id) * shake * .25; item.quaternion.multiply(turn2.setFromAxisAngle(Z, Math.sin(time * 27 + item.id * 2) * shake)); }
    }
    fallen.uBroken.value = inOut(clamp((fallTime - .1) / .9, 0, 1));
    const torn = fallTime - .22;
    featherAge.value = broken ? (torn > 0 ? Math.min(Math.max(featherAge.value, 0) + step, 14) : -1) : Math.min(featherAge.value, 2.4) - step * 4;
    feathers.visible = featherAge.value > 0 && !calm;

    // The photograph leaves its corner and the outline of the oval draws itself.
    const forward = inOut(near("rings")), print = node("map__photo"), size = lerp(1, 2, forward), pin = vector2.set(2.062, 2.148, .046);
    turn.setFromAxisAngle(Z, .07 * forward + (calm ? 0 : Math.sin(time * 1.3) * .004 * (1 + touched("rings") * 5)));
    print.scale.setScalar(size); print.quaternion.copy(turn);
    print.position.copy(pin).multiplyScalar(-size).applyQuaternion(turn).add(vector.set(lerp(pin.x, 1.93, forward), lerp(pin.y, 2.04, forward), lerp(pin.z, .20, forward)));
    outline = focus?.find === "rings" ? (near("rings") > .97 ? Math.min(1, outline + step / 1.6) : outline) : Math.max(0, outline - step * 3);
    if (photo.draw(inOut(outline))) photoTexture.needsUpdate = true;

    // Reading: the lens goes along the line, the draft leaves the desk, the cup rises and the coin turns.
    const reading = near("paquime"), along = calm ? 0 : Math.sin(time * .45);
    vector.set((along * .022 - .012) * reading, .010 * reading + touched("paquime") * .008, (along * .003 - .012) * reading);
    for (const name of ["notebook__lens_ring", "notebook__lens_glass"]) place(name, vector, null);
    const letter = near("gascons");
    place("letters__drafts", vector.set(.03 * letter, .10 * letter + .014 * touched("gascons") + (calm ? 0 : Math.sin(time * 1.1) * .004 * letter), .02 * letter), turn.setFromAxisAngle(X, .52 * letter));
    const cup = near("marchena");
    place("chalice__cup", vector.set(0, .012 * inOut(cup) + .008 * touched("marchena") + (calm ? 0 : Math.sin(time * 1.2) * .003 * cup), 0), turn.setFromAxisAngle(Y, calm ? 0 : time * .35 * cup));
    if (!dragging || focus?.find !== "kushan") { coinSpeed = glide(coinSpeed, calm ? 0 : focus?.find === "kushan" ? .9 : touched("kushan") * 5, 2.4, step); if (focus?.find !== "kushan" && touched("kushan") < .05) coinTurn = glide(coinTurn, Math.round(coinTurn / Math.PI / 2) * Math.PI * 2, 3, step); }
    coinTurn += coinSpeed * step;
    place("coin__face", null, turn.setFromAxisAngle(Y, coinTurn));

    const quake = Math.max(near("agadir"), touched("agadir")), tremor = calm ? 0 : (Math.sin(time * 23) * .5 + Math.sin(time * 37 + 1) * .3 + Math.sin(time * 5.1) * .2) * (.12 + .88 * quake * (.55 + .45 * Math.sin(time * 1.3)));
    drumTurn += calm ? 0 : step * (.10 + .45 * quake);
    place("seismograph__drum", null, turn.setFromAxisAngle(X, drumTurn), true);
    place("seismograph__needle", null, turn.setFromAxisAngle(Y, tremor * .07), true);

    const writing = near("contact"), nib = calm ? 0 : writing;
    place("inkwell__quill", vector.set(0, .03 * writing, .02 * writing), turn.setFromEuler(euler.set(-.12 * writing + Math.sin(time * 7) * .05 * nib, 0, Math.sin(time * 5.3) * .06 * nib + touched("contact") * .1)));
    const pulled = inOut(near("oxford"));
    place("books__oxford", vector.set(.0, .004 * pulled, .065 * pulled + .018 * touched("oxford")), turn.setFromAxisAngle(X, .10 * pulled));

    // The line crosses the painting as in the section, and the light goes from side to side of the stone until somebody reads it.
    drawn.painting.value = inOut(near("linz")) * (acts.linz ?? .52);
    const gaze = near("labels");
    rake.value = lerp(1.8 + touched("labels") * .9, calm ? 1.8 : Math.cos(time * .8) * 1.8, gaze);
    for (const [surface, name] of [["stone", "labels"], ["codex_leaf", "ethiopia"]] as const) drawn[surface].value = clamp(drawn[surface].value + (near(name) > .97 ? step / 1.8 : focus?.find === name ? 0 : -step * 3), 0, 1);
    // A draught lifts the leaf of the codex.
    const lift = -.16 * touched("ethiopia") - (calm ? 0 : .02 + .02 * Math.sin(time * 1.7)) * (1 - near("ethiopia"));
    turn.setFromAxisAngle(gutter, lift);
    place("codex__leaf", vector.copy(hinge).sub(vector2.copy(hinge).applyQuaternion(turn)), turn);

    // The booklet goes from Zaragoza to London, on the same shelf, when the section says so.
    const trip = calm ? (flight.at = (acts.lleida ?? 0) * Math.round(near("lleida"))) : swing(flight, (acts.lleida ?? 0) * Math.round(near("lleida")), 3.2, step), high = Math.sin(clamp(trip, 0, 1) * Math.PI), held = Math.max(touched("lleida"), near("lleida") * (1 - high)) * .012;
    place("quarto__book", vector.set(1.082 * trip, .081 * trip + .16 * high + held + (calm ? 0 : Math.sin(time * 1.6) * .006 * high), .36 * high + held * 2), turn.setFromEuler(euler.set(.10 * high, -.5 * high, .05 * Math.sin(trip * Math.PI * 2))));
    const booklet = node("quarto__book").position, landed = clamp(1 - high * 5 - held * 14, 0, 1);
    onWall.mesh.position.set(booklet.x - .012, booklet.y + .088, .0035); onWall.dark.value = .62 * (.25 + .75 * landed) * clamp(1 - high * 1.2, 0, 1);
    onShelf.mesh.position.set(booklet.x, home("quarto__book").position.y + .081 * trip + .0012, booklet.z); onShelf.dark.value = .7 * landed;

    // The two shocks of the earthquake. After the second, the bracelets fall off the desk and nobody finds them.
    const hour = (acts.latacunga ?? 0) * Math.round(near("latacunga"));
    if (hour !== hourNow) { if (!calm && hour > hourNow && (hour === 1 || hour === 3)) { shock = 1; lampAt = time; } hourNow = hour; }
    shock = Math.max(0, shock - step / 1.7);
    slid = glide(slid, hour >= 3 ? 1 : hour >= 1 ? .35 : 0, shock > 0 ? 2.4 : 5, step); gone = clamp(gone + (hour >= 5 ? step / 1.1 : -step * 1.6), 0, 1);
    const shaken = calm ? 0 : shock * shock + touched("latacunga") * .10, over = clamp(gone / .35, 0, 1), falling = Math.max(0, gone - .35) * 1.1;
    for (const [index, name] of ["pearls__first", "pearls__second"].entries()) {
      const edge = 1.005 - home(name).position.z, side = index ? 1 : -1;
      vector.set((side * .010) * slid + Math.sin(time * 41 + index * 2) * .006 * shaken, Math.abs(Math.sin(time * 33 + index)) * .014 * shaken - 4.9 * falling * falling, lerp((edge - .045) * slid, edge + .02, over) + Math.sin(time * 37 + index * 4) * .006 * shaken + falling * .25);
      place(name, vector, turn.setFromEuler(euler.set(falling * 9 + over * .5, side * (.5 * slid + falling * 3) + Math.sin(time * 29 + index) * .12 * shaken, Math.sin(time * 35 + index) * .10 * shaken)));
      node(name).visible = home(name).position.y + vector.y > -.05;
      onDesk[index].mesh.position.set(node(name).position.x, home(name).position.y + .0006, node(name).position.z + .002); onDesk[index].dark.value = .78 * clamp(1 - vector.y * 40, 0, 1) * (1 - over);
    }

    const pull = inOut(near("archive")) * .15 + touched("archive") * .018;
    place("archive__drawer", vector.set(0, 0, pull), null); place("archive__papers", vector.set(0, 0, pull - .15), null);
    if (laptop.draw(calm ? 4 : time * (.35 + .65 * Math.max(near("method"), touched("method"))))) laptopTexture.needsUpdate = true;
  };

  const shine = (step: number) => {
    // The desk lamp trembles before it stays on.
    const age = time - lampAt, on = awake <= time && lampOn;
    level.x = on ? (calm || age > .34 ? glide(level.x, 1, 9, step) : age < .06 ? .55 : age < .15 ? .12 : age < .20 ? .7 : .3) : glide(level.x, 0, 16, step);
    level.y = glide(level.y, time - awake > .45 ? 1 : 0, 3.2, step);
    const stormy = near("storm"), watching = Math.max(stormy, touched("storm") * .7);
    shared.uWind.value = glide(shared.uWind.value, calm ? 0 : .22 + .12 * Math.sin(time * .31) + .8 * watching, 1.6, step);
    // Lightning, always several seconds apart.
    if (!calm && time > strikeAt) { strikeAt = time + (stormy > .5 ? 4 + 4 * Math.random() : 9 + 12 * Math.random()); flash = 1; shared.uStrike.value.set(-.36 + (stormy > .5 ? .30 : .12) * Math.random(), .10 + .16 * Math.random()); }
    flash = Math.max(0, flash - step / .55);
    const pulse = flash > 0 ? (flash > .82 ? 1 : flash > .70 ? .35 : flash > .55 ? .85 : flash * 1.2) : 0;
    shared.uFlash.value = pulse; level.z = glide(level.z, awake <= time ? 1.15 : 1.9, 2, step);
    cameraFlash = Math.max(0, cameraFlash - step * 4);
    // The laptop wakes last, when the title has moved out of its way.
    level.w = glide(level.w, time - awake > .8 ? 1 : 0, 5, step);
    const lit = [level.x, level.y + cameraFlash * 2.4, level.z * (1 + pulse * 2.6), level.w];
    shared.uLevel.value.set(lit[0], lit[1], lit[2], lit[3]);
    for (const atlas of atlases) lamps.forEach((lamp, index) => {
      const { c, k } = light[lamp], power = lit[index] * k[atlas], at = index * 4, into = gains[atlas].value.elements;
      for (let channel = 0; channel < 3; channel++) into[at + channel] = c[channel] * power;
    });
    shared.uMirror.value.set(lit[0] * .42 + lit[1] * .58, lit[2]);
    for (const { value, color, lamp } of glows) value.value.copy(color).multiplyScalar(lamp === 3 ? level.w * (.8 + .5 * Math.max(near("method"), touched("method"))) : lit[lamp]);
    rope.value.setRGB(.13, .085, .05).multiplyScalar(.12 + .9 * lit[1] + .1 * lit[2]);
    // The title of the page has just landed on the wall. It leaves while a find is open, or it would show behind the years.
    shown.value = glide(shown.value, !focus && time - awake > 1.15 ? 1 : 0, 8, step);
  };

  // ——— Pointer ———
  const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
  ray.params.Line.threshold = .004;
  let dragging = false, moved = false, hovering = false, down: { id: number; x: number; y: number; lastX: number; lastY: number; finger: boolean } | null = null;
  const find = (x: number, y: number) => {
    ray.setFromCamera(pointer.set(x / width * 2 - 1, 1 - y / height * 2), camera);
    let best: string | null = null, nearest = Infinity, small = Infinity, close: string | null = null;
    for (const touch of touches) {
      const inside = ray.ray.intersectsBox(touch.box);
      // The pieces of the broken chair are all over the floor.
      if (!inside && !(touch.name === "lima" && broken)) continue;
      const [hit] = ray.intersectObject(touch.group, true);
      if (hit && hit.distance < nearest) { nearest = hit.distance; best = touch.name; }
      const size = touch.box.getSize(vector).length();
      if (inside && size < small && touch.name !== "storm") { small = size; close = touch.name; }
    }
    // In a gap, as between the sails of the ship, the smallest box around it decides. The window is behind everything, so it only counts where nothing else could be meant.
    return best && (best !== "storm" || !close) ? best : close;
  };
  const local = (event: PointerEvent | WheelEvent) => { const box = canvas.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top] as const; };
  const setHover = (name: string | null) => { if (name === hovered) return; hovered = name; canvas.style.cursor = name ? "pointer" : ""; events.over(name); };
  const onMove = (event: PointerEvent) => {
    const [x, y] = local(event);
    if (event.pointerType === "mouse") { mouse.set(clamp(x / width * 2 - 1, -1, 1), clamp(1 - y / height * 2, -1, 1)); hovering = true; }
    if (!down || down.id !== event.pointerId) return;
    if (!dragging && Math.hypot(event.clientX - down.x, event.clientY - down.y) > (down.finger ? 9 : 5)) { dragging = moved = true; setHover(null); events.grab(); }
    if (dragging) {
      const dx = event.clientX - down.lastX, dy = event.clientY - down.lastY;
      if (focus?.find === "kushan") { coinSpeed = dx * .55; coinTurn += dx * .011; }
      else if (focus) { orbitTo.x = clamp(orbitTo.x + dx * .005, -.75, .75); orbitTo.y = clamp(orbitTo.y + dy * .004, -.45, .45); }
      else { const limit = panLimit(); panTo = clamp(panTo - dx * 4.6 / height, -limit, limit); if (limit < .05) orbitTo.x = clamp(orbitTo.x + dx * .0022, -.26, .26); }
    }
    down.lastX = event.clientX; down.lastY = event.clientY;
  };
  const onDown = (event: PointerEvent) => {
    if (event.button) return;
    down = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, finger: event.pointerType !== "mouse" }; dragging = moved = false;
    canvas.setPointerCapture(event.pointerId);
  };
  const onUp = (event: PointerEvent) => {
    if (!down || down.id !== event.pointerId) return;
    const { finger } = down;
    down = null; dragging = false;
    if (moved || event.type === "pointercancel") return;
    // The second half of a double click would touch whatever the camera is passing in front of.
    if (focus && flying < .3) return;
    const [x, y] = local(event);
    // A finger is wider than its point: with nothing right under it, what is beside it counts.
    const name = find(x, y) ?? (finger && !focus ? find(x, y - 16) ?? find(x, y + 16) ?? find(x - 16, y) ?? find(x + 16, y) : null);
    if (name === toys.lamp) { lampOn = !lampOn; lampAt = time; events.over(finger ? null : name); return; }
    events.pick(name);
  };
  const onLeave = () => { hovering = false; mouse.set(0, 0); setHover(null); };
  const onWheel = (event: WheelEvent) => { if (event.ctrlKey || focus) return; event.preventDefault(); zoomTo = clamp(zoomTo - event.deltaY * (event.deltaMode ? .03 : .0012), 0, 1); };
  canvas.addEventListener("pointermove", onMove); canvas.addEventListener("pointerdown", onDown); canvas.addEventListener("pointerup", onUp); canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave); canvas.addEventListener("wheel", onWheel, { passive: false });

  const setTag = () => {
    const name = hovered ?? hinted, touch = name && !focus ? touches.find(item => item.name === name) : undefined;
    if (!touch) return;
    vector.copy(touch.tag).project(camera);
    const x = clamp((vector.x + 1) / 2 * width, 20 + tag.offsetWidth / 2, width - 20 - tag.offsetWidth / 2), y = clamp((1 - vector.y) / 2 * height - 14, 84 + tag.offsetHeight, height - 90);
    tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
  };

  const resize = () => {
    width = Math.max(1, canvas.clientWidth); height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(ratio); renderer.setSize(width, height, false); dustSize.value = height * ratio * .0085;
  };
  const watch = new ResizeObserver(resize); watch.observe(canvas);
  resize();

  const gl = renderer.getContext() as WebGL2RenderingContext, unfinished: WebGLSync[] = [];
  let frames = 0, spent = 0, behind = 0, tired = 0, settled = false, before: { ratio: number; pace: number } | null = null;
  const draw = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(draw);
    // A fast screen asks for up to 240 pictures a second. Sixty look the same, and with more an ordinary graphics card falls behind and stops for a moment every now and then.
    if (last && now - last < 13.2) return;
    // It never has more than two pictures to finish. With a longer queue the room would move in fits and starts.
    while (unfinished.length && gl.getSyncParameter(unfinished[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(unfinished.shift()!);
    if (unfinished.length > 1) return;
    const gap = last ? now - last : 16; last = now;
    const step = Math.min(gap, 50) / 1000; time += step; shared.uTime.value = calm ? 3 : time;
    // When the pictures arrive late, fewer pixels. Only being late twice in a row counts, because opening a find or another program can also hold it up, and a window that is covered gets one picture a second.
    if (gap < 500 && !settled) { frames++; spent += gap; behind += Math.max(0, gap - 25); }
    if (frames === 45 || spent > 1500) {
      const pace = spent / frames;
      tired = behind > spent * .2 ? tired + 1 : 0; frames = spent = behind = 0;
      if (tired === 2) {
        tired = 0;
        // If fewer pixels did not help, it was the browser saving energy, so they come back.
        if (before && pace > before.pace * .85) { ratio = before.ratio; settled = true; }
        else if (ratio > .7) { before = { ratio, pace }; ratio = Math.max(.7, ratio * .8); }
        else settled = true;
        resize();
      }
    }
    if (hovering && !dragging && down === null) setHover(find((mouse.x + 1) / 2 * width, (1 - mouse.y) / 2 * height));
    if (!focus) { const limit = panLimit(); panTo = clamp(panTo, -limit, limit); }
    pan = glide(pan, panTo, down ? 16 : 3.4, step); zoom = glide(zoom, focus ? 0 : zoomTo, 6, step);
    shine(step); animate(step); moveCamera(step);
    renderer.render(scene, camera); setTag();
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (sync) unfinished.push(sync);
    gl.flush();
  };
  const onHide = () => { cancelAnimationFrame(frame); last = 0; if (!document.hidden && !stopped) frame = requestAnimationFrame(draw); };
  document.addEventListener("visibilitychange", onHide);
  const onLost = (event: Event) => { event.preventDefault(); events.lost(); };
  canvas.addEventListener("webglcontextlost", onLost);

  const stop = () => {
    if (stopped) return;
    stopped = true; cancelAnimationFrame(frame); watch.disconnect(); document.removeEventListener("visibilitychange", onHide);
    canvas.removeEventListener("pointermove", onMove); canvas.removeEventListener("pointerdown", onDown); canvas.removeEventListener("pointerup", onUp); canvas.removeEventListener("pointercancel", onUp);
    canvas.removeEventListener("pointerleave", onLeave); canvas.removeEventListener("wheel", onWheel); canvas.removeEventListener("webglcontextlost", onLost);
    clean();
  };

  // Compile and upload before showing anything, so that the first movements are smooth.
  aim(); view.fov = goal.fov; moveCamera(0); shine(0); animate(0);
  try { await renderer.compileAsync(scene, camera); signal.throwIfAborted(); } catch (reason) { stop(); throw reason; }
  for (const texture of textures.values()) renderer.initTexture(texture);
  // How long this machine takes to draw the room is found out now, in the dark, so that it opens with as many pixels as it can move. The first picture does not count, because it also gets everything ready.
  const pixel = new Uint8Array(4);
  const cost = () => { const from = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - from; };
  cost();
  let best = Infinity;
  for (let i = 0, from = performance.now(); i < 3 || (i < 6 && performance.now() - from < 120); i++) best = Math.min(best, cost());
  // The cost goes with the number of pixels. A machine that could not reach ten pictures a second, even with the fewest, gets the page.
  if (best * Math.min(1, .7 / ratio) ** 2 > 100) { stop(); throw new Error("This machine draws the room too slowly"); }
  if (best > 10) { ratio = Math.min(ratio, Math.max(.7, ratio * Math.sqrt(10 / best))); resize(); }
  frame = requestAnimationFrame(draw);

  const depart = (atOnce: boolean) => {
    Object.assign(from, { fov: view.fov, right: view.right, bottom: view.bottom }); from.position.copy(view.position); from.target.copy(view.target);
    flying = atOnce || calm ? 1 : 0;
  };
  return {
    wake(atOnce = false) { if (awake <= time) return; awake = lampAt = time; if (atOnce) { awake = lampAt = time - 9; level.set(1, 1, 1.15, 1); shown.value = 1; } },
    look(name, atOnce = false) {
      const next = spots.find(item => item.find === name) ?? null;
      if (next === focus) return;
      const between = !!focus && !!next;
      depart(atOnce); focus = next; orbitTo.set(0, 0); arc = between ? .55 : 0;
      if (next) setHover(null);
      if (next?.find === "vision") window.setTimeout(() => { if (focus?.find === "vision" && !calm) cameraFlash = 1; }, FLIGHT * 1000 + 250);
    },
    hint(name) {
      hinted = name;
      // On a narrow screen the room slides until the object can be seen.
      const at = spots.find(item => item.find === name)?.at[0];
      if (at !== undefined && !focus) panTo = clamp(at, -panLimit(), panLimit());
    },
    covered(atRight, atBottom) { right = atRight; bottom = atBottom; },
    words() {
      const metre = lettering.width / title.canvas.width, x = lettering.x - lettering.width / 2 + title.left * metre, y = lettering.y + letterHeight / 2 - title.baseline * metre;
      camera.updateMatrixWorld(); vector.set(x, y, 0).project(camera); vector2.set(x + title.size * metre, y, 0).project(camera);
      return { left: (vector.x + 1) / 2 * width, baseline: (1 - vector.y) / 2 * height, size: (vector2.x - vector.x) / 2 * width };
    },
    toggleLamp() { lampOn = !lampOn; lampAt = time; },
    act(name, value) { acts[name] = value; },
    breakChair(next) { if (next && !broken) featherAge.value = -1; broken = next; },
    stop,
  };
}
