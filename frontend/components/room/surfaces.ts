// What every surface in the room is made of. The names match the parts stored in /public/room/room.bin.
export type Surface = {
  /** Used where there is no picture. */
  color: string;
  /** 0 is a mirror, 1 is chalk. */
  rough: number;
  metal?: number;
  /** A picture in /public/room. */
  map?: string;
  /** A second picture over the first: the photograph of the painting, the cuts of the stone. */
  over?: string;
  /** Seen from both sides, like a sheet of paper. */
  both?: boolean;
};

export const surfaces: Record<string, Surface> = {
  wall: { color: "#1d5057", rough: 0.9, map: "wall" },
  lime: { color: "#8f8876", rough: 0.95, map: "lime" },
  tile: { color: "#c9d0c8", rough: 0.16, map: "tile" },
  tile_border: { color: "#c9d0c8", rough: 0.16, map: "tile-border" },
  walnut: { color: "#5b3520", rough: 0.38, map: "walnut" },
  terracotta: { color: "#8a4b30", rough: 0.42, map: "terracotta" },
  beam: { color: "#4a2f1c", rough: 0.8, map: "oak" },
  window_paint: { color: "#2a3f3f", rough: 0.5 },
  iron: { color: "#3a3836", rough: 0.45, metal: 0.6 },
  glass: { color: "#9fc4c8", rough: 0.03 },
  outside: { color: "#5f7f8c", rough: 1 },
  brass: { color: "#d9a648", rough: 0.28, metal: 1 },
  curtain: { color: "#e9dfc8", rough: 0.9, both: true },
  braid: { color: "#d8a748", rough: 0.55 },
  map: { color: "#dccfa6", rough: 0.85, map: "map" },
  gold: { color: "#e0a93f", rough: 0.32, metal: 1 },
  photo: { color: "#8a8f84", rough: 0.35, map: "photo" },
  vermilion: { color: "#f2492e", rough: 0.45 },
  drawer: { color: "#8c1f1c", rough: 0.32, map: "drawer" },
  crimson: { color: "#a5122f", rough: 0.85, map: "crimson" },
  page_edges: { color: "#d9c7a0", rough: 0.95, map: "page-edges" },
  vellum: { color: "#d6c08e", rough: 0.6, map: "parchment" },
  red_ribbon: { color: "#a8242c", rough: 0.7, both: true },
  label: { color: "#efe4c6", rough: 0.9, map: "labels" },
  leather: { color: "#5a3420", rough: 0.6 },
  rug: { color: "#7a2030", rough: 0.98, map: "rug" },
  paper: { color: "#e6d8b6", rough: 0.92, map: "paper", both: true },
  hull: { color: "#b9783c", rough: 0.5, map: "hull" },
  stern: { color: "#7d211f", rough: 0.5, map: "stern" },
  deck: { color: "#b98d57", rough: 0.7 },
  black: { color: "#14110f", rough: 0.7 },
  dark_wood: { color: "#4a2b18", rough: 0.5 },
  red: { color: "#a32a24", rough: 0.6 },
  lantern: { color: "#ffcf7a", rough: 0.4 },
  spar: { color: "#a8713a", rough: 0.5 },
  sail: { color: "#e6dabd", rough: 0.9, map: "sail", both: true },
  flag: { color: "#f0e8d8", rough: 0.9, map: "flag", both: true },
  pink: { color: "#ee8fa3", rough: 0.8, both: true },
  blue: { color: "#1c46b8", rough: 0.85, map: "blue" },
  shade: { color: "#0f7a4a", rough: 0.12, both: true },
  shade_inside: { color: "#fff1d0", rough: 0.5, both: true },
  bulb: { color: "#ffe2b0", rough: 0.5 },
  graphite: { color: "#3b3e44", rough: 0.42, metal: 0.6 },
  keyboard: { color: "#202226", rough: 0.7, map: "keyboard" },
  matte_black: { color: "#101113", rough: 0.6 },
  screen: { color: "#0c1420", rough: 0.3 },
  pewter: { color: "#8d8f92", rough: 0.38, metal: 0.9 },
  quill: { color: "#ece6da", rough: 0.8, both: true },
  folios: { color: "#d8c9a4", rough: 0.9, map: "folios", both: true },
  parchment: { color: "#d8c08f", rough: 0.7, map: "parchment", both: true },
  enamel: { color: "#1c3bdb", rough: 0.18 },
  lens: { color: "#fbf6e6", rough: 0.08, map: "lens" },
  draft: { color: "#b39c78", rough: 0.9, map: "draft", both: true },
  ribbon: { color: "#e8c21f", rough: 0.6, both: true },
  wax: { color: "#b01c22", rough: 0.28 },
  plum: { color: "#5a1f50", rough: 0.85, map: "plum", both: true },
  coin_gold: { color: "#edb544", rough: 0.34, metal: 1 },
  chart: { color: "#efe6d0", rough: 0.9, map: "chart" },
  ceramic: { color: "#f1ece0", rough: 0.14 },
  coffee: { color: "#1d0f08", rough: 0.05 },
  mark: { color: "#f1ece0", rough: 0.16, map: "mark" },
  red_leather: { color: "#6d1c1a", rough: 0.6 },
  objective: { color: "#1a2440", rough: 0.03 },
  oxford_blue: { color: "#0b2447", rough: 0.45 },
  painting: { color: "#4a3b2c", rough: 0.42, map: "painting", over: "painting-photo" },
  ebony: { color: "#1b120d", rough: 0.24 },
  stone: { color: "#b3a58c", rough: 0.92, map: "stone", over: "stone-letters" },
  stone_side: { color: "#b3a58c", rough: 0.95, map: "stone" },
  codex_leaf: { color: "#b99a6b", rough: 0.82, map: "codex-leaf", both: true },
  pearl: { color: "#efe7dc", rough: 0.13 },
  quarto: { color: "#d6bd86", rough: 0.62, map: "quarto" },
  plate: { color: "#d9a648", rough: 0.42, metal: 0.35, map: "quarto" },
};
