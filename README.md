# jgsops.dev

The website of Anxo Fandiño: old manuscripts, read with AI. Built with Next.js and TypeScript, in English.

![The home page: a study at night with a painting, a stone with letters, a model ship, a map of Spain, a red chair and a desk full of papers](assets/room.jpg)

## Pages

| Route | Content |
| --- | --- |
| `/` | The research: an index of the eight main finds with a section for each one (the Linz painting, the museum labels, the Ethiopian books, Marchena 1620, Lima 1686, Aragon 1598, Paquimé 1566 and the Kushan coin), the way into the archive, the correction in the Bactrian corpus and the method |
| `/archive` | The other six finds: Lleida 1490, Latacunga 1698, two rings in the province of Zamora, Cartagena de Indias c. 1707, the storm of 1722 and Agadir 1731 |
| `/vision` | Computer vision projects: ROMtrack, Squat Judge and BarPath AI |
| `/work/[slug]` | One page for each computer vision project |
| `/input` | Hand-controlled navigation. The camera is optional and its video stays in the browser |
| `/about` | About Anxo |

## The room

The home page has two views of the same sections. The page shows them one after another. The room is a study in 3D where touching an object opens its find, and all fourteen have one:

| Object | Find | Object | Find |
| --- | --- | --- | --- |
| Painting | Linz | Booklet on the shelf | Lleida |
| Stone with letters | Museum labels | Pearl bracelets | Latacunga |
| Old book on a stand | Ethiopia | Map | Zamora |
| Chalice | Marchena | Ship | Cartagena de Indias |
| Red chair | Lima | Window | The storm of 1722 |
| Letters | Aragon | Seismograph | Agadir |
| Notebook | Paquimé | Coin | Kushan |

The red cabinet opens the archive, and the laptop, the inkwell, the blue book and the camera open the method, the contact, the Bactrian corpus and computer vision.

![The same home page read as a page: a 16th-century manuscript with a round lens that turns the handwriting into English](assets/home.jpg)

- The server always sends the page. A small script chooses the room before anything is painted, except for search engines, readers who ask for less motion and browsers without WebGL 2. A machine that cannot draw the room fast enough goes to the page too, and so does a reader whose programs fail to load or take more than fifteen seconds. The reader can change at any time and the choice is remembered (`components/room/view.ts` and `first-view.ts`).
- `components/room/room.tsx` is the interface, `scene.ts` the scene, `objects.ts` says what can be touched and where the camera goes, `surfaces.ts` what everything is made of and `shaders.ts` how it is drawn.
- The models, the textures and the light in `frontend/public/room` were made for this site with Blender. The light is worked out beforehand and stored in two pictures, so nothing that casts a shadow can be moved without working it out again. There are three exceptions. The fall of the abbess’s chair was simulated once (`chair.json`) and the wall and the floor have a second light for when it lies in pieces (`light-fallen-*.webp`). The booklet and the bracelets were left out of the light of everything else, and `scene.ts` draws a soft shadow that follows them.
- Before it opens, the scene measures how long the machine takes to draw the room and chooses how many pixels it can afford. It draws sixty pictures a second at most, even on faster screens, and never leaves more than two unfinished.
- Some objects answer to what the reader does in the text. A section says what has happened with `act()` (`components/research/act.ts`) and `scene.ts` moves the object: the painting splits where the reader drags the line, the booklet goes from the shelf to London and the two shocks of the earthquake shake the desk.
- The finds of the archive arrive in the room after the rest, so the first load stays small (`components/finds/archived.tsx`).
- The map on the wall shows the province of Zamora and no place inside it. Keep it that way.

## The interactive parts

- **Two halves of a painting** (`components/research/halves.tsx`). The photograph in the Linz files and the panel in Madrid, lined up with the program of [cuadro-linz-1007](https://github.com/jgs/cuadro-linz-1007). The list of owners (`owners.tsx`) comes from the same repository. Never write that the painting was stolen: it was returned after the war and there is no known claim.
- **Stone and lamp** (`components/research/stone.tsx`). A drawing, because the photograph belongs to its author and can only be linked. The objects that can be read (`labels.tsx`) come from [letreros-museos](https://github.com/jgs/letreros-museos).
- **Four leaves** (`components/research/leaves.tsx`). Drawings of where the name of the church was, in 1976 and in 2015. The photographs belong to the HMML library and the Ethiopian Church, and can only be linked. The data come from [siete-libros-etiopia](https://github.com/jgs/siete-libros-etiopia).
- **Two cities** (`components/research/two-cities.tsx`). Where the booklet of 1490 was in each year, from [libro-lerida-1490](https://github.com/jgs/libro-lerida-1490). It is a deduction: never write that the book was stolen.
- **Night of the earthquake** (`components/research/night.tsx`). An invented town. The hours and quotations come from [carta-latacunga-1698](https://github.com/jgs/carta-latacunga-1698).
- **Reading lens** (`components/research/lens.tsx`). Each line of folios 162v and 163r has its position on the page, its transcription and an English translation in `lib/manuscript.ts`. The transcription comes from [paquime-huracan-1722](https://github.com/jgs/paquime-huracan-1722). The translation was made with AI and no palaeographer has reviewed it.
- **Three ways** (`components/research/three-ways.tsx`). The reader chooses for Philip II and sees what the governor of Aragon wrote about that option on 25 May and on 2 July 1598, from [gobernador-aragon-1598](https://github.com/jgs/gobernador-aragon-1598).
- **Page that closes** (`components/research/seam.tsx`). The scene that is in the manuscript of 1620 and not in the printed books, from [monja-marchena-1620](https://github.com/jgs/monja-marchena-1620). The printed page is a drawing.
- **Abbess’s chair** (`components/research/abbess-chair.tsx`). An invented chair, drawn in SVG. The two quotations come from [abadesa-lima-1686](https://github.com/jgs/abadesa-lima-1686).
- **Eaten poem** (`components/research/eaten-poem.tsx`). The verses are real text and the termites are painted on a canvas above them. The transcription comes from [poeta-flota-san-jose](https://github.com/jgs/poeta-flota-san-jose).
- **Rings** (`components/research/rings.tsx`). The photographs keep the turn and the crop they were published with. Never add coordinates, place names or the north, because looters would use them. The method is in [fosos-desde-el-aire](https://github.com/jgs/fosos-desde-el-aire).
- **Storm map** (`components/research/storm-map.tsx`). The hours and quotations come from [paquime-huracan-1722](https://github.com/jgs/paquime-huracan-1722). The path is assumed and the spiral is a symbol.
- **Coin** (`components/research/coin.tsx`). A 3D drawing of the two emblems, not a copy of the coin.

## Add a find or move it

1. Publish its repository first.
2. Add a line to `front` or to `archive` in `lib/finds.ts`. The first page has the best ones and the archive has the rest. To move a find, move its line: the pages, the room and the numbers follow.
3. Write its section in `components/finds` and add it to `components/finds/index.ts`.
4. If it has an object, add a row to `components/room/objects.ts`.
5. Read again the sentences that count things by hand: how many come from Seville (`app/page.tsx`) and the ones about specialists (the method).

Percentages are Anxo’s own estimates and must match the ones in the repository.

## Run it

From `frontend`: `npm ci`, then `npm run dev`. Checks: `npm run typecheck`, `npm run build` and `npm run test:input`.

## Image credits

- Vertumnus and Pomona by Caesar van Everdingen (Museo Nacional Thyssen-Bornemisza, inv. 136) and its photograph in the Linz files: Wikimedia Commons, public domain. The frame is a drawing.
- Pendant (A677497) and medal (A676321): © The Board of Trustees of the Science Museum, CC BY-NC-SA 4.0. Cropped, straightened and with the light evened out. The pictures made from them have the same licence.
- Portrait 49.95.2813: The Metropolitan Museum of Art, CC0.
- Ethiopic Manuscript No. 43, leaf 1r: Princeton University Library, no known copyright. It is also the open page of the book in the room.
- Card M25637 of the *Gesamtkatalog der Wiegendrucke*: Staatsbibliothek zu Berlin. Quoted, not covered by the licence of this repository.
- Manuscripts A 331/144, A 331/141, A 331/021, A 330/126, A 331/131 and A 331/249: Biblioteca de la Universidad de Sevilla, public domain, cropped, with highlights added.
- Aerial photographs: derived from PNOA 2006, 2007, 2011 and 2023, CC BY 4.0, scne.es. Turned and cropped, with the plough lines removed except in 2007.
- *Gazeta de Lisboa* (1731), Raynal (1780) and Von Hoff (1840): public domain, cropped, with highlights added.
- Coin photographs: B. K. Afridi and M. N. Qazi, 2025, CC BY-ND 4.0, unmodified.
- Coastlines: Natural Earth, public domain. Provinces: derived from data of the Instituto Geográfico Nacional, CC BY 4.0, scne.es.
- Anatomy illustration: `js-rich-body-highlighter`, MIT. The licence is in `frontend/public/portfolio/anatomy/LICENSE`.
- The videos in `frontend/public/video` are all rights reserved, except `linz-1940.mp4` and `letreros-museos.mp4`, which are CC BY-NC-SA 4.0.
