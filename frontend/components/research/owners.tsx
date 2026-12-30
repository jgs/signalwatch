"use client";

import { useState } from "react";

const before = [["1915", "Auction in Berlin"], ["No date", "Jacques Goudstikker, Amsterdam"]] as const;
const after = [["No date", "Auslander & Wittgenstein, New York"], ["1983", "Baron Thyssen-Bornemisza"]] as const;
const between = [
  ["9 July 1940", "Philipp Brünell sells it to that gallery. He was a merchant of Jewish origin who had fled Berlin in 1938. Goudstikker had died in May, and a German banker, Alois Miedl, now owned the firm."],
  ["24 July 1940", "The Reich Chancellery buys it for 1,900 guilders. It becomes number 1007 of the museum planned in Linz."],
  ["27 June 1945", "It reaches the Allied collecting point in Munich from the salt mine of Altaussee, in Austria."],
  ["7 March 1946", "It goes back to the Netherlands."],
  ["1949", "It is recorded as returned to its owner. The file doesn’t say who that was."],
  ["About 1950", "It is sold. I don’t know where it was until 1976, when a dealer in New York had it."],
] as const;
const Row = ({ row: [when, what] }: { row: readonly [string, string] }) => <li><em>{when}</em><span>{what}</span></li>;

/** The owners that the museum names, with a gap that the archives fill. */
export function Owners() {
  const [open, setOpen] = useState(false);
  return (
    <div className="rx-owners">
      <div>
        <h3>The museum’s page has a gap</h3>
        <p>It goes from a gallery in Amsterdam to another in New York. The archives in Germany and the Netherlands fill most of what lies between.</p>
      </div>
      <div className="rx-owners-card" data-open={open}>
        <ol>{before.map(row => <Row key={row[1]} row={row} />)}</ol>
        <div className="rx-owners-gap"><button type="button" aria-expanded={open} aria-controls="owners-between" onClick={() => setOpen(!open)}>{open ? "Close the gap" : "What happened in between?"}</button></div>
        <div className="rx-owners-between" id="owners-between" inert={!open}><ol>{between.map(row => <Row key={row[0]} row={row} />)}</ol></div>
        <ol>{after.map(row => <Row key={row[1]} row={row} />)}</ol>
      </div>
    </div>
  );
}
