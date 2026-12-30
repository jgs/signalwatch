import { Out } from "@/components/research/out";
import { Rings } from "@/components/research/rings";

const repository = "https://github.com/jgs/fosos-desde-el-aire";

export function ZamoraRings() {
  return (
    <section className="rx-rings" id="rings" data-find="rings" aria-labelledby="rings-title">
      <Rings>
        <p className="rx-year">Prehistory</p>
        <h2 id="rings-title">Two rings you can only see from the air</h2>
        <p className="rx-lead">From the ground you see nothing. But the soil that filled the old ditches holds more water, and some years the crop above them draws the shape.</p>
        <p>An AI trained a small neural network on more than 300,000 ditches that never existed, an idea already tried in a 2025 thesis at Delft. Then it went through 46,787 public aerial photographs of Castile and León. Two candidates were left, both in the province of Zamora.</p>
        <p>The oval is about 140 metres long and the circle 32 metres across. Both places were already on record for the pottery on the surface. The ditches seem to be new.</p>
        <p>I don’t say where they are, to keep looters away. A photograph gives no date, and no archaeologist has reviewed them yet.</p>
        <div className="rx-links"><Out href={repository}>Method and code</Out><Out href="https://x.com/jgsops/status/2136416680255348900">The story, in Spanish</Out></div>
      </Rings>
    </section>
  );
}
