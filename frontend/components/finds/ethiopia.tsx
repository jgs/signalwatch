import { Certainty } from "@/components/research/certainty";
import { Clip } from "@/components/research/clip";
import { Film } from "@/components/research/film";
import { Leaves } from "@/components/research/leaves";
import { Out } from "@/components/research/out";

const repository = "https://github.com/jgs/siete-libros-etiopia";
const record = (number: number) => `https://www.vhmml.org/readingRoom/view/${number}`;

type Pair = { from: string; film: [string, string]; to: string; seen: [string, string]; change: string };
const churches: readonly Pair[] = [
  { from: "St George’s, Shola Washa", film: ["1976", record(206875)], to: "Weiner collection, Chicago", seen: ["2015", record(875576)], change: "The name rubbed out three times and crossed out once. Ten painted figures that weren’t there." },
  { from: "Tach Dann Kidane Mehret", film: ["1976", record(206893)], to: "Weiner collection, Chicago", seen: ["2013", record(875361)], change: "The note of ownership is smudged." },
  { from: "Adbara Maryam, Gondar", film: ["1988", record(201680)], to: "Weiner collection, Chicago", seen: ["2013", record(875336)], change: "The round stamp of the church is now a smear." },
  { from: "Kase Abbo", film: ["1976", record(206868)], to: "Princeton University", seen: ["No. 43", "https://dpul.princeton.edu/ethiopic_manuscripts/catalog/m613n219p"], change: "The last leaf is missing. It had the name of the church." },
];
const people: readonly Pair[] = [
  { from: "Ashenafi Beyene, priest", film: ["1975", record(206945)], to: "Antippas collection, New Orleans", seen: ["2018", record(876083)], change: "The first leaf, with the owner’s name, is missing. It was already torn in 1975." },
  { from: "Haddis, priest", film: ["1974", record(203276)], to: "Subers collection, Kansas", seen: ["Undated", record(873912)], change: "Drawings that aren’t in the film. The owner’s name is still there." },
  { from: "Abba Demissie, Addis Ababa", film: ["1974", record(203555)], to: "Howard University, Washington", seen: ["2012", record(875245)], change: "No important change." },
];
const Pairs = ({ title, pairs }: { title: string; pairs: readonly Pair[] }) => (
  <div>
    <h3>{title}</h3>
    <ul>{pairs.map(({ from, film, to, seen, change }) => (
      <li key={film[1]}><p>{from}<a href={film[1]}>{film[0]}<span className="sr-only">, the film</span></a></p><p>{to}<a href={seen[1]}>{seen[0]}<span className="sr-only">, the book</span></a></p><p>{change}</p></li>
    ))}</ul>
  </div>
);

export function Ethiopia() {
  return (
    <section className="rx-ethiopia" id="ethiopia" data-find="ethiopia" aria-labelledby="ethiopia-title">
      <div className="rx-wide">
        <div className="rx-split">
          <div className="rx-prose">
            <p className="rx-year">1976</p>
            <h2 id="ethiopia-title">Seven books from Ethiopia</h2>
            <p className="rx-lead">In 1976 a book of psalms was filmed in Ethiopia with the name of its church in four places. In 2015 the same book was in Chicago. The name has been rubbed out in three of them and crossed out in the other.</p>
            <p>A program compared 7,865 books filmed in Ethiopia with some 1,700 kept abroad, looking at the leaf on which each text begins. The best pairs were then checked photograph by photograph. About forty pairs failed and seven held up.</p>
            <p>Four of the seven belonged to churches, and in all four the evidence of ownership has changed. I don’t know who did it or how the books left. A book can be abroad without being stolen, and I accuse no one.</p>
            <div className="rx-links"><Out href={repository}>Report and data</Out></div>
          </div>
          <Leaves />
        </div>
        <div className="rx-pairs"><Pairs title="From four churches" pairs={churches} /><Pairs title="From three private libraries" pairs={people} /></div>
        <div className="rx-proof">
          <Film name="etiopia-1976" title="El nombre borrado" length="3 min 49 s" />
          <div>
            <Certainty rows={[
              { claim: "They are the same books", value: "99% each", level: 99 },
              { claim: "Nobody had published these seven pairs", value: "70%", level: 70 },
              { claim: "In the book of psalms someone crossed out the name on purpose", value: "Almost certain" },
              { claim: "Who did it, and when", value: "Unknown" },
            ]} />
            <p className="rx-note">The idea isn’t new. Steve Delamarter’s team, the HMML library, Getatchew Haile and Ted Erho had found similar cases. In September 2026 the Weiner family <a href="https://hmml.org/stories/heritage-returned/">returned 17 books to Ethiopia</a> on their own initiative. Three of these seven were in their collection.</p>
          </div>
        </div>
        <div className="rx-pencil">
          <Clip name="ethiopia-princeton" size={[840, 1045]} marks={[[52.4, 78.2, 13, 10.45]]} alt="First leaf of the Ethiopic manuscript 43 in Princeton, with two columns of text and a pencilled 13 at the bottom" />
          <div>
            <h3>The pencilled 13</h3>
            <p>This is the first leaf of a manuscript in Princeton. Almost rubbed away at the bottom there is a 13. In the film made at Kase Abbo in 1976 the same leaf, with the same stains and the same 13, is the thirteenth.</p>
            <small>Princeton University Library, Ethiopic Manuscript No. 43, leaf 1r. No known copyright.</small>
          </div>
        </div>
      </div>
    </section>
  );
}
