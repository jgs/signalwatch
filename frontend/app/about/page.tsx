import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PortfolioNav, PortfolioFooter } from "@/components/portfolio/shell";
import { profile } from "@/lib/portfolio";

export const metadata: Metadata = { title: "About", description: "Anxo Fandiño studies Intelligent Systems Engineering in Spain and uses AI to read old manuscripts and check history against the original documents." };

export default function AboutPage() {
  return (
    <main className="rx">
      <PortfolioNav />
      <header className="rx-page-head"><h1>An engineering student in the archives</h1></header>
      <section className="rx-about"><div className="rx-wide">
        <div className="rx-prose">
          <p className="rx-lead">I’m Anxo Fandiño, a fourth-year Intelligent Systems Engineering student at Universidad Intercontinental de la Empresa, in Spain.</p>
          <p>Libraries have put millions of old pages online, and many have never been studied. I use AI agents to go through them, read the handwriting and compare what they say with what the books say. The subjects so far run from Kushan coins and Bactrian contracts to the history of Spain and the Atlantic. Lately I also look at museum pieces whose history has a gap.</p>
          <p>I’m not a historian. That is why every study shows its sources, says how sure I am and lists what could prove it wrong.</p>
          <p>I also build <Link href="/vision">computer vision tools for human movement</Link>, mainly with Python, FastAPI, TypeScript and Next.js.</p>
          <div className="rx-links"><Link href="/#research" className="rx-link">See the research<ArrowUpRight size={18} aria-hidden="true" /></Link><a href={profile.linkedin} className="rx-link">My background on LinkedIn<ArrowUpRight size={18} aria-hidden="true" /></a></div>
        </div>
      </div></section>
      <PortfolioFooter />
    </main>
  );
}
