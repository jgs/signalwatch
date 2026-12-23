import Link from "next/link";
import { PortfolioNav } from "@/components/portfolio/shell";

export default function NotFound() {
  return <main className="rx rx-lost"><PortfolioNav /><header className="rx-page-head"><h1>This page is missing from the archive</h1><p>The address may have changed. <Link href="/">Go back to the first page</Link>.</p></header></main>;
}
