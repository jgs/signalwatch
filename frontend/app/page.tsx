import type { ComponentProps, CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PortfolioNav, PortfolioFooter } from "@/components/portfolio/shell";
import { ReadingLens } from "@/components/research/lens";
import { ThreeWays } from "@/components/research/three-ways";
import { Seam } from "@/components/research/seam";
import { AbbessChair } from "@/components/research/abbess-chair";
import { EatenPoem } from "@/components/research/eaten-poem";
import { StormMap } from "@/components/research/storm-map";
import { Rings } from "@/components/research/rings";
import { Coin } from "@/components/research/coin";
import { CoinQuiz } from "@/components/research/coin-quiz";
import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { mexico } from "@/lib/research-maps";
import { folios } from "@/lib/manuscript";

const two = "https://github.com/jgs/paquime-huracan-1722";
const aragon = "https://github.com/jgs/gobernador-aragon-1598";
const marchena = "https://github.com/jgs/monja-marchena-1620";
const lima = "https://github.com/jgs/abadesa-lima-1686";
const cartagena = "https://github.com/jgs/poeta-flota-san-jose";
const agadir = "https://github.com/jgs/agadir-1731";
const zamora = "https://github.com/jgs/fosos-desde-el-aire";
const kushan = "https://github.com/jgs/kushan-coins-khyber-32";

// In the order of the page. Each row of the index takes the colour of its section.
const finds = [
  { id: "paquime", year: "1566", title: "A witness at Paquimé", place: "Northern Mexico", color: "#fff", ink: "#14130f" },
  { id: "gascons", year: "1598", title: "“On the grounds of poor health”", place: "Aragon", color: "#ffe14d", ink: "#14130f" },
  { id: "marchena", year: "1620", title: "“I am the one who ordains you”", place: "Marchena", color: "#5a1f50", ink: "#fff" },
  { id: "lima", year: "1686", title: "Can an abbess have a past?", place: "Lima", color: "#b3123a", ink: "#fff" },
  { id: "cartagena", year: "c. 1707", title: "The poem the insects ate", place: "Cartagena de Indias", color: "#f7a8b8", ink: "#14130f" },
  { id: "storm", year: "1722", title: "Two disasters, one storm?", place: "Tenerife to Huelva", color: "#0b5563", ink: "#fff" },
  { id: "agadir", year: "1731", title: "How a storm became an earthquake", place: "Agadir", color: "#f2492e", ink: "#14130f" },
  { id: "rings", year: "Prehistory", title: "Two rings you can only see from the air", place: "Province of Zamora", color: "#9fd07a", ink: "#14130f" },
  { id: "kushan", year: "2nd century", title: "The Moon and the Sun on a Kushan coin", place: "Kushan Empire", color: "#f0b93a", ink: "#14130f" },
];

const Out = ({ href, children }: { href: string; children: string }) => <a href={href} className="rx-link">{children}<ArrowUpRight size={18} aria-hidden="true" /></a>;

// The stops of the journey that can be placed on a modern map, in the order of the text.
const stops: readonly [string, number, number, ("start" | "end")?][] = [
  ["", 23.66, -103.75], ["Nombre de Dios", 23.849, -104.247], ["Durango", 24.02, -104.658, "end"], ["", 25.913, -105.223], ["Santa Bárbara", 26.803, -105.82, "start"],
  ["Topia", 25.211, -106.572, "end"], ["", 26.417, -108.618], ["San Sebastián", 23.287, -106.064, "end"], ["Paquimé", 30.35, -107.95, "start"], ["Mouth of the Yaqui", 27.62, -110.6],
];
const spot = (lat: number, lon: number) => [Math.round((lon + 114) * 53.46), Math.round((32 - lat) * 60)] as const;

function Film({ name, title, length, note }: { name: string; title: string; length: string; note?: string }) {
  return (
    <figure className="rx-video">
      <video controls preload="none" poster={`/video/${name}.jpg`} width={1280} height={720}><source src={`/video/${name}.mp4`} type="video/mp4" /></video>
      <figcaption>“{title}”, {length}, in Spanish{note ? `. ${note}` : ""}</figcaption>
    </figure>
  );
}

function Journey() {
  return (
    <figure className="rx-journey">
      <svg viewBox={`0 0 ${mexico.w} ${mexico.h}`} role="img" aria-label="Map of northern Mexico with the places named in the account, ending at Paquimé and the mouth of the Yaqui river">
        <path className="rx-land" d={mexico.d} />
        <path className="rx-trail" d={"M" + stops.map(([, lat, lon]) => spot(lat, lon).join(" ")).join("L")} />
        {stops.map(([name, lat, lon, side = "start"], index) => {
          const [x, y] = spot(lat, lon), goal = name === "Paquimé";
          return <g key={index} transform={`translate(${x} ${y})`} className={goal ? "rx-goal" : undefined}><circle r={goal ? 11 : 5} />{name ? <text x={side === "end" ? -14 : goal ? 20 : 13} y={goal ? 9 : 6} textAnchor={side}>{name}</text> : null}</g>;
        })}
      </svg>
      <figcaption>The places I can identify, joined in the order the writer names them. The lines are not the exact roads.</figcaption>
    </figure>
  );
}

// One line across the page: a storm swell on the left, a seismograph trace on the right.
const drift = "M0 100" + Array.from({ length: 700 }, (_, index) => {
  const x = (index + 1) * 2, k = x / 1400, sea = Math.pow(1 - k, .8), quake = Math.pow(k, 2.6);
  const swell = Math.sin(x / 24) * 42 * sea + Math.sin(x / 57 + 1) * 24 * sea;
  const shake = (index % 2 ? 1 : -1) * (Math.abs(Math.sin(index * 12.9898) * 43758.5453 % 1)) * 98 * quake * (.35 + .65 * Math.abs(Math.sin(x / 71)));
  return `L${x} ${(100 + swell + shake).toFixed(1)}`;
}).join("");

const chain: readonly { year: string; who: string; says: string; note: string; clip?: ComponentProps<typeof Clip>; plate?: string }[] = [
  { year: "1731", who: "A letter from Agadir", says: "Fourteen days of storm", note: "Half the city is in ruins and every ship in port is lost. It mentions no tremor.", clip: { name: "agadir-1731", size: [855, 400], alt: "Printed page of the Gazeta de Lisboa, in Portuguese", marks: [[60, 35, 40, 9], [26, 43, 13, 8]] } },
  { year: "1780", who: "Raynal", says: "An earthquake destroyed part of it", note: "The earliest mention of a tremor I have found. He gives no source.", clip: { name: "agadir-1780", size: [830, 388], alt: "Printed page of Raynal’s history, in French", marks: [[37, 31, 60, 12]] } },
  { year: "1822", who: "Journal des voyages", says: "An earthquake destroyed part of it", note: "Almost the same sentence as Raynal, forty-two years on.", plate: "« Un tremblement de terre qui en 1731 en détruisit une partie »" },
  { year: "1840", who: "Von Hoff’s earthquake catalogue", says: "An earthquake lays waste the city", note: "It cites the 1822 magazine. A part of the city has become all of it.", clip: { name: "agadir-1840", size: [940, 440], alt: "Printed page of Von Hoff’s catalogue, in German", marks: [[57, 44, 42, 10]] } },
  { year: "2005", who: "El Mrabet, as others cite him", says: "Intensity IX", note: "The storm now has a figure used to study seismic risk. I have not been able to read this work directly.", plate: "IX" },
];

const method = [
  ["Search", "AI agents go through digitised manuscripts, gazettes, ships’ logs and aerial photographs, looking for things that modern studies don’t mention."],
  ["Read", "Every key passage is transcribed from the image of the original page, keeping the old spelling."],
  ["Try to break it", "I look for earlier publications and rival explanations, and ask a second AI model to argue against the result."],
  ["Publish everything", "Each study includes its sources and data, what is still uncertain and what could prove it wrong. The one thing I keep back is where the two rings are."],
];

export default function HomePage() {
  return (
    <main className="rx">
      <a href="#research" className="pf-skip">Skip to the research</a>
      <PortfolioNav />

      <section className="rx-hero">
        <div className="rx-hero-copy">
          <h1>Old manuscripts, read with AI</h1>
          <div>
            <p>I use AI to search digitised archives, read old handwriting and test what the books say against the original documents.</p>
            <p>This page has been in a Seville notebook since the 16th century. Move the lens over it.</p>
          </div>
        </div>
        <ReadingLens />
      </section>

      <section className="rx-index" id="research" aria-labelledby="index-title">
        <div className="rx-wide">
          <div>
            <h2 id="index-title">Nine finds</h2>
            <p>Each one comes with its sources, what is still uncertain and what could prove it wrong.</p>
            <p>Six of the nine come from manuscripts kept at the University of Seville.</p>
          </div>
          <ol>{finds.map(find => (
            <li key={find.id}><a href={`#${find.id}`} style={{ "--find": find.color, "--find-ink": find.ink } as CSSProperties}><em>{find.year}</em><strong>{find.title}</strong><span>{find.place}</span></a></li>
          ))}</ol>
        </div>
      </section>

      <section className="rx-paquime" id="paquime">
        <div className="rx-wide">
          <header><p className="rx-year">1566</p><h2>A witness at Paquimé</h2></header>
          <div className="rx-paquime-top">
            <div className="rx-prose">
              <p className="rx-lead">Between his accounts, someone in Seville copied two pages by a person who had travelled with Francisco de Ibarra to northern Mexico.</p>
              <p>The writer saw buildings “seven storeys” high and names the city of <em>Patime</em>, almost certainly Paquimé, now a World Heritage site. I have found no earlier edition or citation of the text.</p>
              <p>Until now that journey was known mostly from Baltasar de Obregón’s chronicle of 1584. This account is some fifteen years older and comes from someone else. Of its 27 details that can be checked, 22 appear in sources that don’t depend on it.</p>
              <div className="rx-links"><Out href={two}>Report and data</Out><Out href={`${two}/blob/main/paquime/transcripcion.md`}>Letter-by-letter transcription</Out></div>
            </div>
            <Journey />
          </div>
          <div className="rx-paquime-bottom">
            <Film name="paquime" title="Yo los vi" length="3 min 13 s" />
            <Certainty rows={[
              { claim: "The writer took part in the expedition", value: "Very high" },
              { claim: "Patime is Paquimé", value: "Very high" },
              { claim: "Nobody had published the account", value: "About 92%", level: 92 },
              { claim: "The seven storeys were seen at Paquimé", value: "Probable" },
            ]} />
          </div>
          <details className="rx-transcript">
            <summary>Read both pages in full</summary>
            <div>{folios.map(folio => <div key={folio.id}><h3>Folio {folio.id}</h3><p>{folio.lines.map(line => line[5]).join(" ").replace(/([a-z])- (?=[a-z])/g, "$1")}</p></div>)}</div>
            <small>Translated with AI from my transcription. Words marked (?) are doubtful, and no palaeographer has reviewed it yet.</small>
          </details>
        </div>
      </section>

      <section className="rx-gascons" id="gascons" aria-labelledby="gascons-title">
        <div className="rx-wide">
          <div className="rx-split">
            <div className="rx-prose">
              <p className="rx-year">1598</p>
              <h2 id="gascons-title">“On the grounds of poor health”</h2>
              <p className="rx-lead">Bread was scarce in France, and hungry Gascons were crossing the Pyrenees into Aragon. The governor, Ramón Cerdán, offered Philip II three ways to keep them out.</p>
              <p>These are his own drafts, crossings-out included. Closing a border against plague was ordinary. What is rare is to read someone choosing the reason.</p>
              <p>The disease was not invented. He reports more than 400 of these migrants in the hospital in Zaragoza.</p>
              <div className="rx-links"><Out href={aragon}>Report and data</Out><Out href={`${aragon}/blob/main/transcripcion.md`}>Transcription</Out></div>
            </div>
            <div>
              <Clip name="aragon-1598" size={[1270, 632]} marks={[[40.4, 3.4, 34.4, 7.4]]} alt="Handwritten draft in Spanish with several words crossed out. The words “a titulo de la poca salud” are highlighted" />
              <ThreeWays />
            </div>
          </div>
          <div className="rx-proof">
            <Film name="aragon-1598" title="A título de la poca salud" length="3 min 31 s" note="It gives 80% for novelty, from before my last check." />
            <div>
              <Certainty rows={[
                { claim: "The drafts say this and the proposal was made", value: "95%", level: 95 },
                { claim: "Nobody had published them", value: "88%", level: 88 },
                { claim: "The border was closed", value: "Unknown" },
                { claim: "The letters were sent exactly as drafted", value: "Unknown" },
              ]} />
              <p className="rx-note">In July he says he is only repeating his advice of May. That he changed his favourite is my reading of the two letters.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="rx-marchena" id="marchena" aria-labelledby="marchena-title">
        <div className="rx-wide">
          <div className="rx-split">
            <div className="rx-prose">
              <p className="rx-year">1620</p>
              <h2 id="marchena-title">“I am the one who ordains you”</h2>
              <p className="rx-lead">María de la Antigua worked in the kitchen of a convent in Marchena, near Seville. She wrote that in a dream she was told to say Mass.</p>
              <p>Then a voice she took to be God’s told her that she could be a priest of the “sacrament of love”. The scene survives in a copy that a notary certified in 1620. In the three early editions of her book that I compared, it isn’t there.</p>
              <p>It is a vision, not a real Mass or ordination, and the voice itself leaves the Mass to men.</p>
              <div className="rx-links"><Out href={marchena}>Report and data</Out><Out href={`${marchena}/blob/main/transcripcion.md`}>Transcription</Out></div>
            </div>
            <Seam />
          </div>
          <div className="rx-proof">
            <Film name="marchena-1620" title="Yo soy quien te ordeno" length="3 min 49 s" />
            <Certainty rows={[
              { claim: "The manuscript says this", value: "98%", level: 98 },
              { claim: "The scene is missing from the editions of 1678, 1690 and 1697", value: "98%", level: 98 },
              { claim: "Nobody had published the scene", value: "87%", level: 87 },
              { claim: "Someone removed it to hide it", value: "Unproven" },
            ]} />
          </div>
        </div>
      </section>

      <section className="rx-lima" id="lima" aria-labelledby="lima-title">
        <div className="rx-lima-top">
          <AbbessChair />
          <div className="rx-prose">
            <p className="rx-year">1686</p>
            <h2 id="lima-title">Can an abbess have a past?</h2>
            <p className="rx-lead">In Lima a friar answered yes in writing. He was defending a nun, second in command at her convent, who before entering had had “a stumble in the world”.</p>
            <Clip name="lima-1686" size={[1190, 195]} marks={[[90, 30, 8, 19], [1, 53, 40, 21]]} alt="Handwritten lines in Spanish. The words “tubo Vn tropiesso en el mundo” are highlighted" />
            <p>Two days later the convent voted. The losing side smashed the winner’s chair, and the archbishop resorted to excommunication.</p>
            <p>Historians knew the broken chair, and a linguist had quoted the friar’s paper. I have found nobody who had put the two together.</p>
            <div className="rx-links"><Out href={lima}>Report and data</Out><Out href={`${lima}/blob/main/transcripcion.md`}>Transcription</Out></div>
          </div>
        </div>
        <div className="rx-wide">
          <div className="rx-proof">
            <Film name="lima-1686" title="Un tropiezo en el mundo" length="4 min 19 s" />
            <Certainty rows={[
              { claim: "The paper is genuine and says this", value: "95%", level: 95 },
              { claim: "Nobody had linked it to the election", value: "85%", level: 85 },
              { claim: "The losing candidate was Juana de Cabrera", value: "70%", level: 70 },
              { claim: "She was the nun in the paper", value: "55%", level: 55 },
              { claim: "The fight was about her past", value: "Unproven" },
            ]} />
          </div>
        </div>
      </section>

      <section className="rx-cartagena" id="cartagena" aria-labelledby="cartagena-title">
        <div className="rx-wide">
          <div className="rx-split">
            <div>
              <p className="rx-year">c. 1707</p>
              <h2 id="cartagena-title">The poem the insects ate</h2>
              <Clip name="cartagena-1707" size={[1000, 372]} marks={[[2.4, 57, 84, 17.5]]} alt="Four handwritten lines of verse in Spanish. The line “y en la de Casa Alegre donde asisto” is highlighted" />
            </div>
            <div className="rx-prose">
              <p className="rx-lead">Someone from the fleet of the galleon San José wrote 846 lines against Cartagena de Indias: the leaks, the rent and ten kinds of mosquito.</p>
              <p>Halfway through he explains that termites ate the finished poem. He had to write it all over again, and that second version is the one we can read.</p>
              <p>“And in that of Casa Alegre, where I serve” is the line that places him in the fleet. I don’t know his name or his ship, and I’m not saying he died on the San José.</p>
              <div className="rx-links"><Out href={cartagena}>Report and data</Out><Out href={`${cartagena}/blob/main/transcripcion.md`}>The whole poem</Out></div>
            </div>
          </div>
          <EatenPoem />
          <div className="rx-proof">
            <Film name="cartagena-1707" title="El poeta de la flota" length="3 min 48 s" />
            <Certainty rows={[
              { claim: "The poem exists and says this", value: "99%", level: 99 },
              { claim: "Its author served in that fleet", value: "90%", level: 90 },
              { claim: "Nobody had published or studied it", value: "80%", level: 80 },
              { claim: "It was written before the San José sank, in June 1708", value: "Probable" },
            ]} />
          </div>
        </div>
      </section>

      <section className="rx-hurricane" id="storm" aria-labelledby="storm-title">
        <StormMap />
        <div className="rx-hurricane-copy">
          <p className="rx-year">1722</p>
          <h2 id="storm-title">Two disasters, one storm?</h2>
          <p>On 25 October a hurricane struck Tenerife. The next morning, 1,300 km away, a violent storm tore through the Algarve and Huelva. Each place told its own story. The hours, the winds and a Dutch warship’s log suggest it was the same storm.</p>
        </div>
      </section>
      <section className="rx-hurricane-more">
        <div className="rx-wide">
          <Film name="huracan-1722" title="El Viento Grande" length="3 min 45 s" />
          <div>
            <Certainty rows={[
              { claim: "Both places were devastated a day apart", value: "Certain" },
              { claim: "Nobody had joined them with data", value: "About 85%", level: 85 },
              { claim: "It was a single storm", value: "75–80%", level: 78 },
              { claim: "It was a tropical cyclone", value: "Possible, unproven" },
            ]} />
            <p className="rx-note">The dashed path on the map is my assumption, and the spiral is a symbol, not its real size.</p>
            <div className="rx-links"><Out href={`${two}/blob/main/huracan-1722/informe.md`}>Report</Out><Out href={`${two}/blob/main/huracan-1722/transcripciones.md`}>Original texts</Out></div>
          </div>
        </div>
      </section>

      <section className="rx-agadir" id="agadir" aria-labelledby="agadir-title">
        <div className="rx-wide">
          <header><p className="rx-year">1731</p><h2 id="agadir-title">How a storm became an earthquake</h2>
            <p className="rx-lead">Catalogues list an earthquake that destroyed Agadir, Morocco, in 1731. A letter written there that February describes something else.</p></header>
        </div>
        <svg className="rx-drift" viewBox="0 0 1400 200" preserveAspectRatio="none" aria-hidden="true"><path d={drift} /></svg>
        <div className="rx-wide">
          <ol className="rx-chain">{chain.map(link => (
            <li key={link.year}>
              {link.clip ? <Clip {...link.clip} /> : <div className={link.plate === "IX" ? "rx-plate rx-plate-large" : "rx-plate"} lang={link.plate === "IX" ? undefined : "fr"}>{link.plate}</div>}
              <p className="rx-chain-year">{link.year}</p><h3>{link.says}</h3><p><strong>{link.who}.</strong> {link.note}</p>
            </li>))}
            <li className="rx-chain-end">
              <p className="rx-lead">Moreira and others already doubted this earthquake in 1993. What I add is what happened instead, told by someone who was there, and an earlier source for the mistake.</p>
              <div className="rx-links"><Out href={agadir}>Report</Out><Out href={`${agadir}/blob/main/transcripciones.md`}>Original texts</Out></div>
            </li>
          </ol>
          <Certainty rows={[
            { claim: "A storm ruined half of Agadir in February 1731", value: "97%", level: 97 },
            { claim: "The earthquake is that storm, misremembered", value: "85%", level: 85 },
            { claim: "Nobody had published this", value: "85%", level: 85 },
          ]} />
        </div>
      </section>

      <section className="rx-rings" id="rings" aria-labelledby="rings-title">
        <Rings>
          <p className="rx-year">Prehistory</p>
          <h2 id="rings-title">Two rings you can only see from the air</h2>
          <p className="rx-lead">From the ground you see nothing. But the soil that filled the old ditches holds more water, and some years the crop above them draws the shape.</p>
          <p>An AI trained a small neural network on more than 300,000 ditches that never existed, an idea already tried in a 2025 thesis at Delft. Then it went through 46,787 public aerial photographs of Castile and León. Two candidates were left, both in the province of Zamora.</p>
          <p>The oval is about 140 metres long and the circle 32 metres across. Both places were already on record for the pottery on the surface. The ditches seem to be new.</p>
          <p>I don’t say where they are, to keep looters away. A photograph gives no date, and no archaeologist has reviewed them yet.</p>
          <div className="rx-links"><Out href={zamora}>Method and code</Out><Out href="https://x.com/jgsops/status/2136416680255348900">The story, in Spanish</Out></div>
        </Rings>
      </section>

      <section className="rx-kushan" id="kushan" aria-labelledby="kushan-title">
        <div className="rx-wide">
          <div className="rx-kushan-coin"><Coin /><small>A drawing of the two emblems, not a copy of the coin. Drag to turn it.</small></div>
          <div className="rx-kushan-copy">
            <p className="rx-year">2nd century</p>
            <h2 id="kushan-title">The Moon and the Sun on a Kushan coin</h2>
            <p>A published catalogue groups three gold coins of King Huvishka under one warrior type. I identified the reverse in photograph 32 as Mao and Miiro, the Moon and the Sun. <a href={`${kushan}#which-coin-is-different`}>Joe Cribb agrees with that identification</a>.</p>
            <CoinQuiz />
            <div className="rx-links"><Out href={`${kushan}/blob/main/Kushan-study.pdf`}>17-page study</Out><Out href={`${kushan}/blob/main/EVIDENCE.md`}>Evidence</Out></div>
          </div>
        </div>
      </section>

      <section className="rx-oxford">
        <div className="rx-wide">
          <h2>A correction in Oxford’s Bactrian corpus</h2>
          <p>Two contracts in the Invisible East Digital Corpus shared an identical 108-character line that fitted only one of them. I reported it, and the team corrected line 3′ of <a href="https://www.invisible-east.org/corpus/24/">DOC 5</a>. You can compare it with <a href="https://www.invisible-east.org/corpus/4/">DOC 116</a>. Nicholas Sims-Williams had already published the correct reading.</p>
        </div>
      </section>

      <section className="rx-method" id="method">
        <div className="rx-wide">
          <h2>How I work</h2>
          <ol>{method.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ol>
          <p className="rx-method-note">The searching, reading and translating are done largely by AI, mainly Claude. The percentages are my own estimates. Joe Cribb agrees with the identification of the coin. No specialist has yet reviewed the other studies.</p>
        </div>
      </section>

      <section className="rx-software">
        <div className="rx-wide">
          <h2>I also build computer vision</h2>
          <p>Barbell paths, squat analysis and rehabilitation at home, from an ordinary camera.</p>
          <Link href="/vision" className="rx-button">See the projects</Link>
        </div>
      </section>
      <PortfolioFooter />
    </main>
  );
}
