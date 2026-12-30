import { folios } from "@/lib/manuscript";
import { mexico } from "@/lib/research-maps";
import { Certainty } from "@/components/research/certainty";
import { Film } from "@/components/research/film";
import { ReadingLens } from "@/components/research/lens";
import { Out } from "@/components/research/out";

const repository = "https://github.com/jgs/paquime-huracan-1722";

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

export function Paquime() {
  return (
    <section className="rx-paquime" id="paquime" data-find="paquime">
      <div className="rx-wide">
        <header><p className="rx-year">1566</p><h2>A witness at Paquimé</h2></header>
        <div className="rx-room-lens"><p>This page has been in a Seville notebook since the 16th century. Move the lens over it.</p><ReadingLens /></div>
        <div className="rx-paquime-top">
          <div className="rx-prose">
            <p className="rx-lead">Between his accounts, someone in Seville copied two pages by a person who had travelled with Francisco de Ibarra to northern Mexico.</p>
            <p>The writer saw buildings “seven storeys” high and names the city of <em>Patime</em>, almost certainly Paquimé, now a World Heritage site. I have found no earlier edition or citation of the text.</p>
            <p>Until now that journey was known mostly from Baltasar de Obregón’s chronicle of 1584. This account is some fifteen years older and comes from someone else. Of its 27 details that can be checked, 22 appear in sources that don’t depend on it.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href={`${repository}/blob/main/paquime/transcripcion.md`}>Letter-by-letter transcription</Out></div>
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
  );
}
