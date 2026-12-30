import { Certainty } from "@/components/research/certainty";
import { Film } from "@/components/research/film";
import { Out } from "@/components/research/out";
import { Seam } from "@/components/research/seam";

const repository = "https://github.com/jgs/monja-marchena-1620";

export function Marchena() {
  return (
    <section className="rx-marchena" id="marchena" data-find="marchena" aria-labelledby="marchena-title">
      <div className="rx-wide">
        <div className="rx-split">
          <div className="rx-prose">
            <p className="rx-year">1620</p>
            <h2 id="marchena-title">“I am the one who ordains you”</h2>
            <p className="rx-lead">María de la Antigua worked in the kitchen of a convent in Marchena, near Seville. She wrote that in a dream she was told to say Mass.</p>
            <p>Then a voice she took to be God’s told her that she could be a priest of the “sacrament of love”. The scene survives in a copy that a notary certified in 1620. In the three early editions of her book that I compared, it isn’t there.</p>
            <p>It is a vision, not a real Mass or ordination, and the voice itself leaves the Mass to men.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href={`${repository}/blob/main/transcripcion.md`}>Transcription</Out></div>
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
  );
}
