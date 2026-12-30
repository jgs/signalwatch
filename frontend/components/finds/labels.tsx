import { Certainty } from "@/components/research/certainty";
import { Film } from "@/components/research/film";
import { Labels } from "@/components/research/labels";
import { Out } from "@/components/research/out";
import { Stone } from "@/components/research/stone";

const repository = "https://github.com/jgs/letreros-museos";

export function MuseumLabels() {
  return (
    <section className="rx-unknown" id="labels" data-find="labels" aria-labelledby="labels-title">
      <div className="rx-wide">
        <div className="rx-split">
          <div className="rx-prose">
            <p className="rx-year">Undated</p>
            <h2 id="labels-title">Four labels that said “unknown”</h2>
            <p className="rx-lead">The museum in Soissons, in the north of France, has a stone with five worn lines. Its record says that they are “impossible to decipher”. They are by Horace.</p>
            <p>He says that silver hidden under the ground doesn’t shine. In 1860 the local history bulletin drew the same five lines on the front of a house in the town, so this is probably that very stone.</p>
            <p>Three more objects, in New York and London, had an “unknown” on their label and the answer written on them.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href="https://archive.org/details/bulletindelasoc07archgoog/page/n134/mode/1up">The same lines in 1860</Out></div>
          </div>
          <Stone />
        </div>
        <Labels />
        <div className="rx-proof">
          <Film name="letreros-museos" title="Escondida, no brilla" length="3 min 48 s" />
          <div>
            <Certainty rows={[
              { claim: "The four objects say this", value: "98%", level: 98 },
              { claim: "The stone is the one from that house", value: "90%", level: 90 },
              { claim: "Nobody had linked the two", value: "70%", level: 70 },
              { claim: "Nobody had named the man in the drawing", value: "65%", level: 65 },
            ]} />
            <p className="rx-note">In the photograph I can make out 51 of the 64 letters. The poem supplies the rest. The pendant and the medal are well-known types, so only the museum’s record is new there.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
