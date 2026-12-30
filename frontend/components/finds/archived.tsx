"use client";

import { useEffect } from "react";
import { archive } from "@/lib/finds";
import { sections } from ".";

/** The finds of the archive, for the room. */
export default function Archived({ arrived }: { arrived: (here: boolean) => void }) {
  useEffect(() => { arrived(true); return () => arrived(false); }, [arrived]);
  return <>{archive.map(({ id }) => { const Section = sections[id]; return <Section key={id} />; })}</>;
}
