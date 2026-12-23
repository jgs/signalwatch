# jgsops.dev

The website of Anxo Fandiño: old manuscripts, read with AI. Built with Next.js and TypeScript, in English.

![The home page: a 16th-century manuscript with a round lens that turns the handwriting into English](assets/home.jpg)

## Pages

| Route | Content |
| --- | --- |
| `/` | The research: Paquimé 1566, the storm of 1722, Agadir 1731, the Kushan coin, the correction in the Bactrian corpus and the method |
| `/vision` | Computer vision projects: ROMtrack, Squat Judge and BarPath AI |
| `/work/[slug]` | One page for each computer vision project |
| `/input` | Hand-controlled navigation. The camera is optional and its video stays in the browser |
| `/about` | About Anxo |

## The interactive parts

- **Reading lens** (`components/research/lens.tsx`). Each line of folios 162v and 163r has its position on the page, its transcription and an English translation in `lib/manuscript.ts`. The transcription comes from [paquime-huracan-1722](https://github.com/jgs/paquime-huracan-1722). The translation was made with AI and no palaeographer has reviewed it.
- **Storm map** (`components/research/storm-map.tsx`). The hours and quotations come from the same repository. The path is assumed and the spiral is a symbol.
- **Coin** (`components/research/coin.tsx`). A 3D drawing of the two emblems, not a copy of the coin.

To add a finding, publish its repository first, then add a section to `app/page.tsx`. Percentages are Anxo's own estimates and must match the ones in the repository.

## Run it

From `frontend`: `npm ci`, then `npm run dev`. Checks: `npm run typecheck`, `npm run build` and `npm run test:input`.

## Image credits

- Manuscript A 331/144: Biblioteca de la Universidad de Sevilla, public domain.
- *Gazeta de Lisboa* (1731), Raynal (1780) and Von Hoff (1840): public domain, cropped, with highlights added.
- Coin photographs: B. K. Afridi and M. N. Qazi, 2025, CC BY-ND 4.0, unmodified.
- Coastlines: Natural Earth, public domain.
- Anatomy illustration: `js-rich-body-highlighter`, MIT. The licence is in `frontend/public/portfolio/anatomy/LICENSE`.
- The videos in `frontend/public/video` are all rights reserved.

`backend/` and `docker/` belong to an earlier project, SIGNALWATCH, which is no longer part of the website.
