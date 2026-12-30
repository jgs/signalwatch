import { Coin } from "@/components/research/coin";
import { CoinQuiz } from "@/components/research/coin-quiz";
import { Out } from "@/components/research/out";

const repository = "https://github.com/jgs/kushan-coins-khyber-32";

export function Kushan() {
  return (
    <section className="rx-kushan" id="kushan" data-find="kushan" aria-labelledby="kushan-title">
      <div className="rx-wide">
        <div className="rx-kushan-coin"><Coin /><small>A drawing of the two emblems, not a copy of the coin. Drag to turn it.</small></div>
        <div className="rx-kushan-copy">
          <p className="rx-year">2nd century</p>
          <h2 id="kushan-title">The Moon and the Sun on a Kushan coin</h2>
          <p>A published catalogue groups three gold coins of King Huvishka under one warrior type. I identified the reverse in photograph 32 as Mao and Miiro, the Moon and the Sun. <a href={`${repository}#which-coin-is-different`}>Joe Cribb agrees with that identification</a>.</p>
          <CoinQuiz />
          <div className="rx-links"><Out href={`${repository}/blob/main/Kushan-study.pdf`}>17-page study</Out><Out href={`${repository}/blob/main/EVIDENCE.md`}>Evidence</Out></div>
        </div>
      </div>
    </section>
  );
}
