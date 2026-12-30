import { AbbessChair } from "@/components/research/abbess-chair";
import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { Film } from "@/components/research/film";
import { Out } from "@/components/research/out";

const repository = "https://github.com/jgs/abadesa-lima-1686";

export function Lima() {
  return (
    <section className="rx-lima" id="lima" data-find="lima" aria-labelledby="lima-title">
      <div className="rx-lima-top">
        <AbbessChair />
        <div className="rx-prose">
          <p className="rx-year">1686</p>
          <h2 id="lima-title">Can an abbess have a past?</h2>
          <p className="rx-lead">In Lima a friar answered yes in writing. He was defending a nun, second in command at her convent, who before entering had had “a stumble in the world”.</p>
          <Clip name="lima-1686" size={[1190, 195]} marks={[[90, 30, 8, 19], [1, 53, 40, 21]]} alt="Handwritten lines in Spanish. The words “tubo Vn tropiesso en el mundo” are highlighted" />
          <p>Two days later the convent voted. The losing side smashed the winner’s chair, and the archbishop resorted to excommunication.</p>
          <p>Historians knew the broken chair, and a linguist had quoted the friar’s paper. I have found nobody who had put the two together.</p>
          <div className="rx-links"><Out href={repository}>Report and data</Out><Out href={`${repository}/blob/main/transcripcion.md`}>Transcription</Out></div>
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
  );
}
