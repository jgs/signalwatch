import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { EatenPoem } from "@/components/research/eaten-poem";
import { Film } from "@/components/research/film";
import { Out } from "@/components/research/out";

const repository = "https://github.com/jgs/poeta-flota-san-jose";

export function Cartagena() {
  return (
    <section className="rx-cartagena" id="cartagena" data-find="cartagena" aria-labelledby="cartagena-title">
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
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href={`${repository}/blob/main/transcripcion.md`}>The whole poem</Out></div>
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
  );
}
