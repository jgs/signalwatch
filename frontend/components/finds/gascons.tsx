import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { Film } from "@/components/research/film";
import { Out } from "@/components/research/out";
import { ThreeWays } from "@/components/research/three-ways";

const repository = "https://github.com/jgs/gobernador-aragon-1598";

export function Gascons() {
  return (
    <section className="rx-gascons" id="gascons" data-find="gascons" aria-labelledby="gascons-title">
      <div className="rx-wide">
        <div className="rx-split">
          <div className="rx-prose">
            <p className="rx-year">1598</p>
            <h2 id="gascons-title">“On the grounds of poor health”</h2>
            <p className="rx-lead">Bread was scarce in France, and hungry Gascons were crossing the Pyrenees into Aragon. The governor, Ramón Cerdán, offered Philip II three ways to keep them out.</p>
            <p>These are his own drafts, crossings-out included. Closing a border against plague was ordinary. What is rare is to read someone choosing the reason.</p>
            <p>The disease was not invented. He reports more than 400 of these migrants in the hospital in Zaragoza.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href={`${repository}/blob/main/transcripcion.md`}>Transcription</Out></div>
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
  );
}
