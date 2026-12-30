import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { Film } from "@/components/research/film";
import { Out } from "@/components/research/out";
import { TwoCities } from "@/components/research/two-cities";

const repository = "https://github.com/jgs/libro-lerida-1490";

export function Lleida() {
  return (
    <section className="rx-lleida" id="lleida" data-find="lleida" aria-labelledby="lleida-title">
      <div className="rx-wide">
        <div className="rx-split">
          <div className="rx-prose">
            <p className="rx-year">1490</p>
            <h2 id="lleida-title">The only known copy, twice</h2>
            <p className="rx-lead">In 1912 the only known copy of a book printed in Lleida in 1490 was in Zaragoza Cathedral. Today the only known copy is in London, in the British Library.</p>
            <p>It is a booklet of twenty leaves with made-up letters from the sultan Mehmed II. I think that both are the same one.</p>
            <p>It is a deduction. I haven’t seen the book, it has no stamp or signature that proves it, and the one in London lacks a last blank leaf that the other seems to have had. I don’t know how it left the cathedral, and I accuse no one.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out><Out href="https://data.cerl.org/istc/im00063500">Its record in the world catalogue</Out></div>
          </div>
          <div>
            <TwoCities />
            <Clip name="lleida-card" size={[1400, 285]} marks={[[1.6, 60, 33.5, 34], [39.8, 64, 33.8, 22]]} alt="Handwritten card with the two copies: “Zaragoza BCa. London BL (IA 52610)”" />
            <p className="rx-note">The handwritten card of the world catalogue names both cities.</p>
          </div>
        </div>
        <div className="rx-proof">
          <Film name="lerida-1490" title="Dos ciudades" length="4 min 8 s" />
          <div>
            <Certainty rows={[
              { claim: "It was in Zaragoza Cathedral in 1912 and 1917", value: "98%", level: 98 },
              { claim: "No library in Spain lists it today", value: "95%", level: 95 },
              { claim: "It is the same book", value: "90%", level: 90 },
              { claim: "Nobody had told this", value: "75%", level: 75 },
              { claim: "How it left the cathedral", value: "Unknown" },
            ]} />
            <p className="rx-note">John Paul Floyd showed in 2018 that four other books from the cathedral had been in Ehrman’s collection. He doesn’t mention this one.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
