import type { CSSProperties } from "react";
import Link from "next/link";
import { PortfolioNav, PortfolioFooter } from "@/components/portfolio/shell";
import { sections } from "@/components/finds";
import { Folders } from "@/components/finds/folders";
import { ReadingLens } from "@/components/research/lens";
import { Room } from "@/components/room/room";
import { ViewSwitch } from "@/components/room/view-switch";
import { firstView } from "@/components/room/first-view";
import { archive, count, finds, front } from "@/lib/finds";

const method = [
  ["Search", "AI agents go through digitised manuscripts, museum catalogues, ships’ logs and aerial photographs, looking for things that modern studies don’t mention."],
  ["Read", "Every key passage is transcribed from the image of the original page, keeping the old spelling."],
  ["Try to break it", "I look for earlier publications and rival explanations, and ask a second AI model to argue against the result."],
  ["Publish everything", "Each study includes its sources and data, what is still uncertain and what could prove it wrong. I only keep back where the two rings are."],
];

function Sections() {
  return (
    <>
      <section className="rx-hero">
        <div className="rx-hero-copy">
          <h1>Old manuscripts, read with AI</h1>
          <div>
            <p>I use AI to search digitised archives, read old handwriting and test what the books say against the original documents.</p>
            <p>This page has been in a Seville notebook since the 16th century. Move the lens over it.</p>
          </div>
        </div>
        <ReadingLens />
      </section>

      <section className="rx-index" id="research" data-find="research" aria-labelledby="index-title">
        <div className="rx-wide">
          <div>
            <h2 id="index-title">{count(front)} finds</h2>
            <p>The newest come first. Each one has its sources, what is still uncertain and what could prove it wrong.</p>
            <p><a href="#archive">{count(archive)} more are in the archive</a>. Half of the {count(finds).toLowerCase()} come from manuscripts kept at the University of Seville.</p>
          </div>
          <ol>{front.map(find => (
            <li key={find.id}><a href={`#${find.id}`} style={{ "--find": find.color, "--find-ink": find.ink } as CSSProperties}><em>{find.year}</em><strong>{find.title}</strong><span>{find.place}</span></a></li>
          ))}</ol>
        </div>
      </section>

      {front.map(({ id }) => { const Section = sections[id]; return <Section key={id} />; })}

      <section className="rx-archive" id="archive" data-find="archive" aria-labelledby="archive-title">
        <div className="rx-wide">
          <div>
            <h2 id="archive-title">The archive</h2>
            <p>{count(archive)} more finds, as carefully checked as the first {count(front).toLowerCase()}.</p>
          </div>
          <Folders page="/archive" />
        </div>
      </section>

      <section className="rx-oxford" id="oxford" data-find="oxford">
        <div className="rx-wide">
          <h2>A correction in Oxford’s Bactrian corpus</h2>
          <p>Two contracts in the Invisible East Digital Corpus shared an identical 108-character line that fitted only one of them. I reported it, and the team corrected line 3′ of <a href="https://www.invisible-east.org/corpus/24/">DOC 5</a>. You can compare it with <a href="https://www.invisible-east.org/corpus/4/">DOC 116</a>. Nicholas Sims-Williams had already published the correct reading.</p>
        </div>
      </section>

      <section className="rx-method" id="method" data-find="method">
        <div className="rx-wide">
          <h2>How I work</h2>
          <ol>{method.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ol>
          <p className="rx-method-note">The searching, reading and translating are done largely by AI, mainly Claude. The percentages are my own estimates. Joe Cribb agrees with the identification of the coin. No specialist has published a review of the other studies.</p>
        </div>
      </section>

      <section className="rx-software" id="vision" data-find="vision">
        <div className="rx-wide">
          <h2>I also build computer vision</h2>
          <p>Barbell paths, squat analysis and rehabilitation at home, from an ordinary camera.</p>
          <Link href="/vision" className="rx-button">See the projects</Link>
        </div>
      </section>
      <PortfolioFooter />
    </>
  );
}

export default function HomePage() {
  return (
    <main className="rx">
      <script dangerouslySetInnerHTML={{ __html: firstView }} />
      <a href="#research" className="pf-skip">Skip to the research</a>
      <PortfolioNav><ViewSwitch /></PortfolioNav>
      <Room><Sections /></Room>
    </main>
  );
}
