import { Certainty } from "@/components/research/certainty";
import { Film } from "@/components/research/film";
import { Halves } from "@/components/research/halves";
import { Out } from "@/components/research/out";
import { Owners } from "@/components/research/owners";

const repository = "https://github.com/jgs/cuadro-linz-1007";

export function Linz() {
  return (
    <section className="rx-linz" id="linz" data-find="linz" aria-labelledby="linz-title">
      <div className="rx-wide">
        <div className="rx-split">
          <div className="rx-prose">
            <p className="rx-year">1940</p>
            <h2 id="linz-title">The painting bought for Hitler’s museum</h2>
            <p className="rx-lead">The old woman in the turban is a god in disguise. Vertumnus wants to come close to Pomona without being recognised. The panel has a story of its own that you can’t see by looking at it.</p>
            <p>Caesar van Everdingen painted it around 1640, and today it belongs to the Thyssen museum in Madrid. In July 1940 it was bought for the museum that Hitler wanted to open in Linz, Austria. The museum’s web page doesn’t mention it.</p>
            <p>Each half of the story was already in print. I have found nobody who had joined them.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href="https://www.museothyssen.org/en/collection/artists/everdingen-caesar-van/vertumnus-and-pomona">The museum’s page</Out><Out href="https://www.dhm.de/datenbank/linzdbv2/queryresult.php?obj_no=LI001013">The Linz file</Out></div>
          </div>
          <Halves />
        </div>
        <Owners />
        <div className="rx-proof">
          <Film name="linz-1940" title="Disfrazado" length="4 min 29 s" />
          <div>
            <Certainty rows={[
              { claim: "The panel in Madrid is number 1007 of the Linz collection", value: "99%", level: 99 },
              { claim: "It was bought for the museum Hitler wanted to open", value: "99%", level: 99 },
              { claim: "Nobody had joined the two halves", value: "85%", level: 85 },
              { claim: "Who got it back in 1949", value: "Unknown" },
            ]} />
            <p className="rx-note">I’m not saying that it is stolen. It was returned after the war and sold again, and I know of no claim. Nor am I saying that the museum hides it.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
