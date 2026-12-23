"use client";

import { useState } from "react";

const coins = [
  { id: 31, alt: "Gold coin with two standing figures framed by long standards", hint: "Long standards frame this pair, as they do on one of the others." },
  { id: 32, alt: "Gold coin with two standing figures and a short inscription on each side", hint: "" },
  { id: 33, alt: "Gold coin with two standing figures framed by tall outer implements", hint: "Tall standards frame this pair, as they do on one of the others." },
];

export function CoinQuiz() {
  const [picked, setPicked] = useState<number | null>(null);
  const answer = picked === null ? "Look at the space between each figure and the rim, then pick one."
    : picked === 32 ? "Yes, number 32. Two short inscriptions sit where the others have standards. I read the figures as Mao and Miiro, the Moon and the Sun."
      : `${coins.find(coin => coin.id === picked)?.hint} Try again.`;
  return (
    <div className="rx-quiz">
      <h3>The catalogue lists these three as one type. Which is different?</h3>
      <div>{coins.map(coin => <button key={coin.id} type="button" aria-pressed={picked === coin.id} data-right={picked === coin.id && coin.id === 32} onClick={() => setPicked(coin.id)}>
        <img src={`/research/khyber-${coin.id}.webp`} alt={coin.alt} width={250} height={242} loading="lazy" /><span>{coin.id}</span>
      </button>)}</div>
      <p role="status">{answer}</p>
      <small>Photographs: B. K. Afridi and M. N. Qazi, <a href="https://tpmap.org/submission/index.php/tpm/article/download/3676/2736/8182#page=16">2025, p. 1704</a>, <a href="https://creativecommons.org/licenses/by-nd/4.0/">CC BY-ND 4.0</a>.</small>
    </div>
  );
}
