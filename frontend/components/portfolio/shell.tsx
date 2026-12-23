import Link from "next/link";
import { profile } from "@/lib/portfolio";
import { CopyEmail } from "./copy-email";

export function PortfolioNav() {
  return (
    <header className="rx-nav"><nav aria-label="Main">
      <Link href="/" className="rx-name">Anxo Fandiño</Link>
      <div><Link href="/#research">Research</Link><Link href="/#method">Method</Link><Link href="/vision">Computer vision</Link><Link href="/about">About</Link></div>
    </nav></header>
  );
}

export function PortfolioFooter() {
  return (
    <footer className="rx-footer" id="contact">
      <h2>Know a source I missed?</h2>
      <p>An earlier edition, a ship’s log, a better reading of a word. Corrections are as welcome as questions.</p>
      <div className="rx-footer-mail"><CopyEmail email={profile.email} /></div>
      <div className="rx-footer-links">
        <a href={profile.github}>GitHub</a><a href={profile.twitter}>X</a><a href={profile.linkedin}>LinkedIn</a>
        <Link href="/vision">Computer vision</Link><Link href="/about">About</Link>
      </div>
      <small>Manuscript: Biblioteca de la Universidad de Sevilla, <a href="https://archive.org/details/A331144">A 331/144</a>, public domain. Coastlines: Natural Earth.</small>
    </footer>
  );
}
