import type { Metadata } from "next";
import { PortfolioNav, PortfolioFooter } from "@/components/portfolio/shell";
import { sections } from "@/components/finds";
import { Folders } from "@/components/finds/folders";
import { archive, count } from "@/lib/finds";

export const metadata: Metadata = {
  title: "The archive",
  description: `${count(archive)} more finds: ${archive.map(({ title, year }) => `${title} (${year})`).join(", ")}.`,
};

export default function ArchivePage() {
  return (
    <main className="rx">
      <a href="#folders" className="pf-skip">Skip to the finds</a>
      <PortfolioNav />
      <div className="rx-list">
        <section className="rx-archive" id="folders" aria-labelledby="archive-title">
          <div className="rx-wide">
            <div>
              <h1 id="archive-title">The archive</h1>
              <p>{count(archive)} finds that are not on the first page. They are as carefully checked as the others.</p>
            </div>
            <Folders />
          </div>
        </section>
        {archive.map(({ id }) => { const Section = sections[id]; return <Section key={id} />; })}
      </div>
      <PortfolioFooter />
    </main>
  );
}
