import type { ReactNode } from "react";
import Link from "next/link";
import { profile } from "@/lib/portfolio";
import { CopyEmail } from "./copy-email";

const manuscripts = ["A 331/144", "A 331/141", "A 331/021", "A 330/126", "A 331/131", "A 331/249"];

export function PortfolioNav({ children }: { children?: ReactNode }) {
  return (
    <header className="rx-nav"><nav aria-label="Main">
      <Link href="/" className="rx-name">Anxo Fandiño</Link>
      <div><Link href="/#research">Research</Link><Link href="/#method">Method</Link><Link href="/vision">Computer vision</Link><Link href="/about">About</Link>{children}</div>
    </nav></header>
  );
}

export function PortfolioFooter() {
  return (
    <footer className="rx-footer" id="contact" data-find="contact">
      <h2>Know a source I missed?</h2>
      <p>An earlier edition, a ship’s log, a better reading of a word. Corrections are as welcome as questions.</p>
      <div className="rx-footer-mail"><CopyEmail email={profile.email} /></div>
      <div className="rx-footer-links">
        <a href={profile.github}>GitHub</a><a href={profile.twitter}>X</a><a href={profile.linkedin}>LinkedIn</a>
        <Link href="/archive">Archive</Link><Link href="/vision">Computer vision</Link><Link href="/about">About</Link>
      </div>
      <small>Manuscripts: Biblioteca de la Universidad de Sevilla, {manuscripts.map((shelfmark, index) => <span key={shelfmark}>{index ? ", " : ""}<a href={`https://archive.org/details/${shelfmark.replace(/\W/g, "")}`}>{shelfmark}</a></span>)}, public domain. Painting by Van Everdingen and photograph from the Linz files: Wikimedia Commons, public domain. Pendant and medal: © The Board of Trustees of the Science Museum, <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>, adapted. Portrait: The Metropolitan Museum of Art, CC0. Ethiopian leaf: Princeton University Library, no known copyright. Catalogue card: <span lang="de">Gesamtkatalog der Wiegendrucke</span>, <span lang="de">Staatsbibliothek zu Berlin</span>. Aerial photographs: derived from PNOA 2006, 2007, 2011 and 2023, CC BY 4.0, scne.es. Coastlines: Natural Earth. Provinces: derived from data of the Instituto Geográfico Nacional, CC BY 4.0, scne.es.</small>
    </footer>
  );
}
