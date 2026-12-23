import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Hand, ScanLine } from "lucide-react";
import { PortfolioNav, PortfolioFooter } from "@/components/portfolio/shell";
import { WorkIndex } from "@/components/portfolio/work-index";

export const metadata: Metadata = { title: "Computer vision", description: "Computer vision projects by Anxo Fandiño: rehabilitation tracking in the browser, squat analysis and barbell paths." };

export default function VisionPage() {
  return (
    <main className="portfolio">
      <PortfolioNav />
      <header className="rx-page-head"><h1>Computer vision for human movement</h1><p>What an ordinary camera can tell you about a lift or an exercise, and where it stops being reliable.</p></header>
      <WorkIndex />
      <section className="pf-explorations" id="explorations" aria-labelledby="explorations-title">
        <div className="pf-section-heading"><h2 id="explorations-title">Try it yourself</h2></div>
        <div className="pf-exploration-links pf-exploration-pair">
          <a href="#movement-study" className="pf-exploration-link"><ScanLine size={24} aria-hidden="true" /><div><h3>Movement study</h3><p>The anatomy behind three familiar lifts. An educational illustration, not measured activation.</p></div><ArrowUpRight size={24} aria-hidden="true" /></a>
          <Link href="/input" className="pf-exploration-link"><Hand size={24} aria-hidden="true" /><div><h3>You&apos;re the input</h3><p>Move through the projects with your hands. The camera is optional and the video stays in your browser.</p></div><ArrowUpRight size={24} aria-hidden="true" /></Link>
        </div>
      </section>
      <PortfolioFooter />
    </main>
  );
}
