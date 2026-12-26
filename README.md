# jgsops.dev

The website of Anxo Fandiño: old manuscripts, read with AI. Built with Next.js and TypeScript, in English.

![The home page: a study at night with a model ship, a map of Spain, a red chair and a desk full of papers](assets/room.jpg)

## Pages

| Route | Content |
| --- | --- |
| `/` | The research: an index of the nine finds with a section for each one (Paquimé 1566, Aragon 1598, Marchena 1620, Lima 1686, Cartagena de Indias c. 1707, the storm of 1722, Agadir 1731, two rings in the province of Zamora and the Kushan coin), the correction in the Bactrian corpus and the method |
| `/vision` | Computer vision projects: ROMtrack, Squat Judge and BarPath AI |
| `/work/[slug]` | One page for each computer vision project |
| `/input` | Hand-controlled navigation. The camera is optional and its video stays in the browser |
| `/about` | About Anxo |

## The room

The home page has two views of the same sections. The page shows them one after another. The room is a study in 3D where touching an object opens its find: the notebook is Paquimé, the letters are Aragon, the chalice is Marchena, the chair is Lima, the ship is Cartagena de Indias, the window is the storm, the seismograph is Agadir, the map is Zamora and the coin is Kushan. The laptop, the inkwell, the blue book and the camera open the method, the contact, the Bactrian corpus and computer vision.

![The same home page read as a page: a 16th-century manuscript with a round lens that turns the handwriting into English](assets/home.jpg)

- The server always sends the page. A small script chooses the room before anything is painted, except for search engines, readers who ask for less motion and browsers without WebGL 2. A machine that cannot draw the room fast enough goes to the page too. The reader can change at any time and the choice is remembered (`components/room/view.ts` and `first-view.ts`).
- `components/room/room.tsx` is the interface, `scene.ts` the scene, `objects.ts` says what can be touched and where the camera goes, `surfaces.ts` what everything is made of and `shaders.ts` how it is drawn.
- The models, the textures and the light in `frontend/public/room` were made for this site with Blender. The light is worked out beforehand and stored in two pictures, so nothing that casts a shadow can be moved without working it out again. The abbess’s chair is the exception: its fall was simulated once (`chair.json`) and the wall and the floor have a second light for when it lies in pieces (`light-fallen-*.webp`).
- Before it opens, the scene measures how long the machine takes to draw the room and chooses how many pixels it can afford. It draws sixty pictures a second at most, even on faster screens, and never leaves more than two unfinished.
- The map on the wall shows the province of Zamora and no place inside it. Keep it that way.

## The interactive parts

- **Reading lens** (`components/research/lens.tsx`). Each line of folios 162v and 163r has its position on the page, its transcription and an English translation in `lib/manuscript.ts`. The transcription comes from [paquime-huracan-1722](https://github.com/jgs/paquime-huracan-1722). The translation was made with AI and no palaeographer has reviewed it.
- **Three ways** (`components/research/three-ways.tsx`). The reader chooses for Philip II and sees what the governor of Aragon wrote about that option on 25 May and on 2 July 1598, from [gobernador-aragon-1598](https://github.com/jgs/gobernador-aragon-1598).
- **Page that closes** (`components/research/seam.tsx`). The scene that is in the manuscript of 1620 and not in the printed books, from [monja-marchena-1620](https://github.com/jgs/monja-marchena-1620). The printed page is a drawing.
- **Abbess’s chair** (`components/research/abbess-chair.tsx`). An invented chair, drawn in SVG. The two quotations come from [abadesa-lima-1686](https://github.com/jgs/abadesa-lima-1686).
- **Eaten poem** (`components/research/eaten-poem.tsx`). The verses are real text and the termites are painted on a canvas above them. The transcription comes from [poeta-flota-san-jose](https://github.com/jgs/poeta-flota-san-jose).
- **Rings** (`components/research/rings.tsx`). The photographs keep the turn and the crop they were published with. Never add coordinates, place names or the north, because looters would use them. The method is in [fosos-desde-el-aire](https://github.com/jgs/fosos-desde-el-aire).
- **Storm map** (`components/research/storm-map.tsx`). The hours and quotations come from the same repository. The path is assumed and the spiral is a symbol.
- **Coin** (`components/research/coin.tsx`). A 3D drawing of the two emblems, not a copy of the coin.

To add a finding, publish its repository first, then add a row to `lib/finds.ts`, a section to `app/page.tsx` and, if it has an object, a row to `components/room/objects.ts`, and change the number of finds in the index and in `app/layout.tsx`. Percentages are Anxo's own estimates and must match the ones in the repository.

## Run it

From `frontend`: `npm ci`, then `npm run dev`. Checks: `npm run typecheck`, `npm run build` and `npm run test:input`.

## Image credits

- Manuscripts A 331/144, A 331/141, A 331/021, A 330/126 and A 331/249: Biblioteca de la Universidad de Sevilla, public domain, cropped, with highlights added.
- Aerial photographs: derived from PNOA 2006, 2007, 2011 and 2023, CC BY 4.0, scne.es. Turned and cropped, with the plough lines removed except in 2007.
- *Gazeta de Lisboa* (1731), Raynal (1780) and Von Hoff (1840): public domain, cropped, with highlights added.
- Coin photographs: B. K. Afridi and M. N. Qazi, 2025, CC BY-ND 4.0, unmodified.
- Coastlines: Natural Earth, public domain. Provinces: derived from data of the Instituto Geográfico Nacional, CC BY 4.0, scne.es.
- Anatomy illustration: `js-rich-body-highlighter`, MIT. The licence is in `frontend/public/portfolio/anatomy/LICENSE`.
- The videos in `frontend/public/video` are all rights reserved.
