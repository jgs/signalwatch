"use client";

import { inArchive } from "@/lib/finds";
import { setView, useView } from "./view";

/** In the navigation of the home page, to go from the room to the page and back. */
export function ViewSwitch() {
  const room = useView() === "room";
  return <button type="button" className="rx-switch" onClick={event => {
    if (event.detail > 1) return; // A double click counts as one, or it would go and come back.
    setView(room ? "page" : "room"); window.scrollTo({ top: 0, behavior: "instant" });
    // The page doesn't have the finds of the archive.
    if (room && inArchive(window.location.hash.slice(1))) window.location.assign(`/archive${window.location.hash}`);
  }}>{room ? "Read as a page" : "Enter the room"}</button>;
}
