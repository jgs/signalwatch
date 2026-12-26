import { useSyncExternalStore } from "react";

export type View = "room" | "page";
const CHANGE = "rx-view", KEY = "view";

const current = (): View => (document.documentElement.dataset.view === "room" ? "room" : "page");
const subscribe = (tell: () => void) => { window.addEventListener(CHANGE, tell); return () => window.removeEventListener(CHANGE, tell); };
/** The home page can be read as a page or walked as a room. The server always sends the page. */
export const useView = () => useSyncExternalStore(subscribe, current, () => "page" as View);

export function setView(view: View, remember = true) {
  if (view === "room") document.documentElement.dataset.view = "room"; else delete document.documentElement.dataset.view;
  if (remember) try { localStorage.setItem(KEY, view); } catch { /* A private window may refuse. The choice lasts until the page is closed. */ }
  window.dispatchEvent(new Event(CHANGE));
}

/** The same choice as first-view.ts, for when the reader comes from another page of the site. */
export function chosenView(): View {
  if (!("WebGL2RenderingContext" in window && "DecompressionStream" in window)) return "page";
  let kept: string | null = null;
  try { kept = localStorage.getItem(KEY); } catch { /* As above. */ }
  return kept ? (kept === "room" ? "room" : "page") : window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "page" : "room";
}
