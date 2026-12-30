import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { Film } from "@/components/research/film";
import { Night } from "@/components/research/night";
import { Out } from "@/components/research/out";

const repository = "https://github.com/jgs/carta-latacunga-1698";

export function Latacunga() {
  return (
    <section className="rx-latacunga" id="latacunga" data-find="latacunga" aria-labelledby="latacunga-title">
      <div className="rx-wide">
        <div className="rx-split">
          <div className="rx-prose">
            <p className="rx-year">1698</p>
            <h2 id="latacunga-title">The man who dug out his friend</h2>
            <p className="rx-lead">One night in June an earthquake destroyed Latacunga, in present-day Ecuador. Mateo de la Escalera got out alive, heard his friend calling from the rubble next door and had him “almost free” when a second shock killed him.</p>
            <p>He tells it himself in a letter that took seven months to reach Seville, where an early copy survives. The earthquake is well known. The letter was in the library’s catalogue, but I have found nobody who had published or studied it.</p>
            <p>Other accounts from 1698 confirm who died, and at what time. The rescue is told only by him, in a letter in which he also asks for a favour.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href={`${repository}/blob/main/transcripcion.md`}>The whole letter</Out></div>
          </div>
          <div>
            <Night />
            <Clip name="latacunga-1698" size={[1500, 183]} marks={[[72.6, 25, 26, 34], [.8, 60, 23.4, 39]]} alt="Two handwritten lines in Spanish. The words “cassi ya libre y desenterrado” are highlighted" />
            <p className="rx-note">“That having him almost free and dug out, another shock came, as great as the first.”</p>
          </div>
        </div>
        <div className="rx-proof">
          <Film name="latacunga-1698" title="Casi ya libre" length="4 min 4 s" />
          <Certainty rows={[
            { claim: "The letter is genuine and says this", value: "96%", level: 96 },
            { claim: "Nobody had published it", value: "85%", level: 85 },
            { claim: "He is the Escalera who founded a noble estate in 1705", value: "Almost certain" },
            { claim: "More than 14,000 people died", value: "Unconfirmed" },
            { claim: "The volcano threw out fire", value: "False, geologists say" },
          ]} />
        </div>
      </div>
    </section>
  );
}
