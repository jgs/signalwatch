import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export const base = "/room/";

/** One material of a piece: how many vertices and indices it has, how far its picture repeats and where its bytes are. */
type Part = { m: string; v: number; i: number; u: number; d: [planes: number, indices: number, length: number] };
/** A piece of the room. `t` places it, `b` is the corner and the size of the box its vertices are measured in. */
type Piece = { n: string; a: "r" | "o"; t: number[]; b: [x: number, y: number, z: number, size: number]; p: Part[] };

export type Shape = { surface: string; repeat: number; position: Uint16Array; normal: Int16Array; uv: Uint16Array; light: Uint16Array; index: Uint32Array };
export type Model = { name: string; atlas: "r" | "o"; matrix: number[]; corner: [number, number, number]; size: number; shapes: Shape[] };

const CHANNELS = 9;

function unpack(bytes: Uint8Array, start: number, part: Part): Shape {
  const count = part.v, planes = bytes.subarray(start + part.d[0], start + part.d[0] + count * CHANNELS * 2);
  // Each channel holds the difference with the previous vertex, low bytes first and high bytes after.
  const read = (channel: number, put: (vertex: number, value: number) => void) => {
    const low = channel * 2 * count, high = low + count;
    let value = 0;
    for (let vertex = 0; vertex < count; vertex++) {
      const code = planes[low + vertex] | (planes[high + vertex] << 8);
      value = (value + ((code >>> 1) ^ -(code & 1))) & 65535;
      put(vertex, value);
    }
  };
  const position = new Uint16Array(count * 4), normal = new Int16Array(count * 4), uv = new Uint16Array(count * 2), light = new Uint16Array(count * 2);
  for (let axis = 0; axis < 3; axis++) read(axis, (vertex, value) => { position[vertex * 4 + axis] = value; });
  const fold = [new Int16Array(count), new Int16Array(count)];
  for (let axis = 0; axis < 2; axis++) {
    read(3 + axis, (vertex, value) => { fold[axis][vertex] = value; });
    read(5 + axis, (vertex, value) => { uv[vertex * 2 + axis] = value; });
    read(7 + axis, (vertex, value) => { light[vertex * 2 + axis] = value; });
  }
  for (let vertex = 0; vertex < count; vertex++) {
    let x = fold[0][vertex] / 2047, y = fold[1][vertex] / 2047;
    const z = 1 - Math.abs(x) - Math.abs(y), back = Math.max(-z, 0);
    x += x >= 0 ? -back : back; y += y >= 0 ? -back : back;
    const scale = 32767 / Math.hypot(x, y, z);
    normal[vertex * 4] = x * scale; normal[vertex * 4 + 1] = y * scale; normal[vertex * 4 + 2] = z * scale;
  }
  const index = new Uint32Array(part.i);
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer), part.i, 4, bytes.subarray(start + part.d[1], start + part.d[1] + part.d[2]));
  return { surface: part.m, repeat: part.u, position, normal, uv, light, index };
}

export async function loadModels(): Promise<Model[]> {
  const [response] = await Promise.all([fetch(`${base}room.bin`), MeshoptDecoder.ready]);
  if (!response.ok || !response.body) throw new Error("The room could not be loaded");
  const bytes = new Uint8Array(await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const length = new DataView(bytes.buffer).getUint32(0, true);
  const pieces: Piece[] = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + length)));
  return pieces.map(piece => ({
    name: piece.n, atlas: piece.a, matrix: piece.t, corner: [piece.b[0], piece.b[1], piece.b[2]], size: piece.b[3],
    shapes: piece.p.map(part => unpack(bytes, 4 + length, part)),
  }));
}

export const loadImage = (name: string) => new Promise<HTMLImageElement>((done, fail) => {
  const image = new Image();
  image.onload = () => done(image);
  image.onerror = () => fail(new Error(`${name} could not be loaded`));
  image.src = `${base}${name}.webp`;
});

export const loadJson = async <T,>(name: string): Promise<T> => {
  const response = await fetch(`${base}${name}.json`);
  if (!response.ok) throw new Error(`${name} could not be loaded`);
  return response.json();
};
