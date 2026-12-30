// What can be touched in the room and where the camera goes to look at it. Distances in metres, seen from the middle of the wall.
export type Spot = {
  /** The find it opens. It is also the address of its section. */
  find: string;
  /** Pieces of the model, by the first half of their name. */
  parts: readonly string[];
  at: readonly [x: number, y: number, z: number];
  /** How much around the object must fit in the picture. */
  radius: number;
  /** Where the camera looks from. */
  from: readonly [x: number, y: number, z: number];
};

export const spots: readonly Spot[] = [
  { find: "paquime", parts: ["notebook"], at: [.10, .84, .72], radius: .29, from: [-.05, .78, .62] },
  { find: "gascons", parts: ["letters"], at: [-.68, .84, .70], radius: .29, from: [.10, .75, .65] },
  { find: "marchena", parts: ["chalice"], at: [.855, .90, .855], radius: .20, from: [-.25, .28, 1] },
  { find: "lima", parts: ["chair"], at: [1.52, .70, .72], radius: .76, from: [-.35, .22, 1] },
  { find: "cartagena", parts: ["ship"], at: [-.08, 2.07, .16], radius: .47, from: [.14, -.06, 1] },
  { find: "storm", parts: ["window"], at: [-1.54, 1.93, -.1], radius: .74, from: [.16, 0, 1] },
  { find: "agadir", parts: ["seismograph"], at: [-1.52, 1.16, .20], radius: .26, from: [.20, .35, 1] },
  { find: "rings", parts: ["map"], at: [1.69, 1.985, .03], radius: .50, from: [-.02, .02, 1] },
  { find: "kushan", parts: ["coin"], at: [.58, .895, .69], radius: .125, from: [-.10, .20, 1] },
  { find: "method", parts: ["laptop"], at: [-.36, .92, .42], radius: .22, from: [.27, .28, 1] },
  { find: "contact", parts: ["inkwell"], at: [.20, .96, .32], radius: .21, from: [0, .18, 1] },
  { find: "linz", parts: ["painting"], at: [.905, 2.02, .03], radius: .34, from: [-.04, -.02, 1] },
  { find: "labels", parts: ["slab"], at: [.965, 1.365, .07], radius: .36, from: [-.05, .05, 1] },
  { find: "ethiopia", parts: ["codex"], at: [-1.355, .76, .62], radius: .24, from: [.10, .55, .85] },
  { find: "lleida", parts: ["quarto"], at: [-.06, 1.84, .12], radius: .66, from: [.10, .05, 1] },
  { find: "latacunga", parts: ["pearls"], at: [-.26, .81, .90], radius: .13, from: [.12, .55, .80] },
  { find: "archive", parts: ["archive"], at: [-1.24, 1.0, .42], radius: .30, from: [.12, .42, 1] },
  { find: "oxford", parts: ["books"], at: [.385, 1.77, .125], radius: .19, from: [-.12, .04, 1] },
  { find: "vision", parts: ["camera"], at: [-1.76, .74, .66], radius: .19, from: [.35, .24, 1] },
];

/** Things that answer without opening anything. */
export const toys = { lamp: "lamp", mug: "mug" } as const;
