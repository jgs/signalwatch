import { Certainty } from "@/components/research/certainty";
import { Film } from "@/components/research/film";
import { Out } from "@/components/research/out";
import { StormMap } from "@/components/research/storm-map";

const repository = "https://github.com/jgs/paquime-huracan-1722";

export function Storm() {
  return (
    <>
      <section className="rx-hurricane" id="storm" data-find="storm" aria-labelledby="storm-title">
        <StormMap />
        <div className="rx-hurricane-copy">
          <p className="rx-year">1722</p>
          <h2 id="storm-title">Two disasters, one storm?</h2>
          <p>On 25 October a hurricane struck Tenerife. The next morning, 1,300 km away, a violent storm tore through the Algarve and Huelva. Each place told its own story. The hours, the winds and a Dutch warship’s log suggest it was the same storm.</p>
        </div>
      </section>
      <section className="rx-hurricane-more" data-find="storm">
        <div className="rx-wide">
          <Film name="huracan-1722" title="El Viento Grande" length="3 min 45 s" />
          <div>
            <Certainty rows={[
              { claim: "Both places were devastated a day apart", value: "Certain" },
              { claim: "Nobody had joined them with data", value: "About 85%", level: 85 },
              { claim: "It was a single storm", value: "75–80%", level: 78 },
              { claim: "It was a tropical cyclone", value: "Possible, unproven" },
            ]} />
            <p className="rx-note">The dashed path on the map is my assumption, and the spiral is a symbol, not its real size.</p>
            <div className="rx-links"><Out href={`${repository}/blob/main/huracan-1722/informe.md`}>Report</Out><Out href={`${repository}/blob/main/huracan-1722/transcripciones.md`}>Original texts</Out></div>
          </div>
        </div>
      </section>
    </>
  );
}
