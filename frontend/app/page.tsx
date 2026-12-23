import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PortfolioNav, PortfolioFooter } from "@/components/portfolio/shell";
import { ReadingLens } from "@/components/research/lens";
import { StormMap } from "@/components/research/storm-map";
import { Coin } from "@/components/research/coin";
import { CoinQuiz } from "@/components/research/coin-quiz";
import { Certainty } from "@/components/research/certainty";
import { mexico } from "@/lib/research-maps";
import { folios } from "@/lib/manuscript";

const two = "https://github.com/jgs/paquime-huracan-1722";
const agadir = "https://github.com/jgs/agadir-1731";
const kushan = "https://github.com/jgs/kushan-coins-khyber-32";

const Out = ({ href, children }: { href: string; children: string }) => <a href={href} className="rx-link">{children}<ArrowUpRight size={18} aria-hidden="true" /></a>;

// The stops of the journey that can be placed on a modern map, in the order of the text.
const stops: readonly [string, number, number, ("start" | "end")?][] = [
  ["", 23.66, -103.75], ["Nombre de Dios", 23.849, -104.247], ["Durango", 24.02, -104.658, "end"], ["", 25.913, -105.223], ["Santa Bárbara", 26.803, -105.82, "start"],
  ["Topia", 25.211, -106.572, "end"], ["", 26.417, -108.618], ["San Sebastián", 23.287, -106.064, "end"], ["Paquimé", 30.35, -107.95, "start"], ["Mouth of the Yaqui", 27.62, -110.6],
];
const spot = (lat: number, lon: number) => [Math.round((lon + 114) * 53.46), Math.round((32 - lat) * 60)] as const;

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

const chain = [
  { year: "1731", who: "A letter from Agadir", says: "Fourteen days of storm", note: "Half the city is in ruins and every ship in port is lost. It mentions no tremor.", image: "agadir-1731", size: [855, 400], alt: "Printed page of the Gazeta de Lisboa, in Portuguese", marks: [[60, 35, 40, 9], [26, 43, 13, 8]] },
  { year: "1780", who: "Raynal", says: "An earthquake destroyed part of it", note: "The earliest mention of a tremor I have found. He gives no source.", image: "agadir-1780", size: [830, 388], alt: "Printed page of Raynal’s history, in French", marks: [[37, 31, 60, 12]] },
  { year: "1822", who: "Journal des voyages", says: "An earthquake destroyed part of it", note: "Almost the same sentence as Raynal, forty-two years on.", plate: "« Un tremblement de terre qui en 1731 en détruisit une partie »" },
  { year: "1840", who: "Von Hoff’s earthquake catalogue", says: "An earthquake lays waste the city", note: "It cites the 1822 magazine. A part of the city has become all of it.", image: "agadir-1840", size: [940, 440], alt: "Printed page of Von Hoff’s catalogue, in German", marks: [[57, 44, 42, 10]] },
  { year: "2005", who: "El Mrabet, as others cite him", says: "Intensity IX", note: "The storm now has a figure used to study seismic risk. I have not been able to read this work directly.", plate: "IX" },
];

const method = [
  ["Search", "AI agents go through digitised manuscripts, gazettes and ships’ logs, looking for passages that modern studies don’t mention."],
  ["Read", "Every key passage is transcribed from the image of the original page, keeping the old spelling."],
  ["Try to break it", "I look for earlier publications and rival explanations, and ask a second AI model to argue against the result."],
  ["Publish everything", "Each study includes its sources and data, what is still uncertain and what could prove it wrong."],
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

      <section className="rx-paquime" id="research">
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
            <figure className="rx-video">
              <video controls preload="none" poster="/video/paquime.jpg" width={1280} height={720}><source src="/video/paquime.mp4" type="video/mp4" /></video>
              <figcaption>“Yo los vi”, 3 min 13 s, in Spanish</figcaption>
            </figure>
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

      <section className="rx-hurricane" aria-labelledby="storm-title">
        <StormMap />
        <div className="rx-hurricane-copy">
          <p className="rx-year">1722</p>
          <h2 id="storm-title">Two disasters, one storm?</h2>
          <p>On 25 October a hurricane struck Tenerife. The next morning, 1,300 km away, a violent storm tore through the Algarve and Huelva. Each place told its own story. The hours, the winds and a Dutch warship’s log suggest it was the same storm.</p>
        </div>
      </section>
      <section className="rx-hurricane-more">
        <div className="rx-wide">
          <figure className="rx-video">
            <video controls preload="none" poster="/video/huracan-1722.jpg" width={1280} height={720}><source src="/video/huracan-1722.mp4" type="video/mp4" /></video>
            <figcaption>“El Viento Grande”, 3 min 45 s, in Spanish</figcaption>
          </figure>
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

      <section className="rx-agadir" aria-labelledby="agadir-title">
        <div className="rx-wide">
          <header><p className="rx-year">1731</p><h2 id="agadir-title">How a storm became an earthquake</h2>
            <p className="rx-lead">Catalogues list an earthquake that destroyed Agadir, Morocco, in 1731. A letter written there that February describes something else.</p></header>
        </div>
        <svg className="rx-drift" viewBox="0 0 1400 200" preserveAspectRatio="none" aria-hidden="true"><path d={drift} /></svg>
        <div className="rx-wide">
          <ol className="rx-chain">{chain.map(link => (
            <li key={link.year}>
              {link.image && link.size && link.marks ? <div className="rx-clip"><img src={`/research/${link.image}.webp`} alt={link.alt} width={link.size[0]} height={link.size[1]} loading="lazy" />{link.marks.map(([left, top, width, height]) => <i key={left} aria-hidden="true" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }} />)}</div> : <div className={link.plate === "IX" ? "rx-plate rx-plate-large" : "rx-plate"} lang={link.plate === "IX" ? undefined : "fr"}>{link.plate}</div>}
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

      <section className="rx-kushan" aria-labelledby="kushan-title">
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
          <p className="rx-method-note">The searching, reading and translating are done largely by AI, mainly Claude. The percentages are my own estimates. No specialist has yet reviewed the three studies on 1566, 1722 and 1731.</p>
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
