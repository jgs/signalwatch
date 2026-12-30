import type { CSSProperties } from "react";
import Link from "next/link";
import { archive } from "@/lib/finds";

/** The drawer of the archive: a folder for each find, with its colour on the tab. */
export const Folders = ({ page = "" }: { page?: string }) => (
  <ol className="rx-folders">{archive.map(({ id, year, title, place, color, ink }) => (
    <li key={id}><Link href={`${page}#${id}`} style={{ "--find": color, "--find-ink": ink } as CSSProperties}><em>{year}</em><span><strong>{title}</strong><small>{place}</small></span></Link></li>
  ))}</ol>
);
