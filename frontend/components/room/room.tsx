"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { finds } from "@/lib/finds";
import { insist } from "./insist";
import type { Room as Scene } from "./scene";
import { chosenView, setView, useView } from "./view";

/** What the other objects open. */
const others: Record<string, { title: string; color: string; ink: string }> = {
  method: { title: "How I work", color: "#f0b93a", ink: "#14130f" },
  contact: { title: "Know a source I missed?", color: "#1c3bdb", ink: "#fff" },
  oxford: { title: "A correction in Oxford’s Bactrian corpus", color: "#fff", ink: "#14130f" },
  vision: { title: "I also build computer vision", color: "#fff", ink: "#14130f" },
  mug: { title: "About me", color: "#fff", ink: "#14130f" },
  lamp: { title: "Switch the lamp", color: "#fff", ink: "#14130f" },
};
const about = (name: string | null) => finds.find(find => find.id === name) ?? (name ? { year: "", ...others[name] } : null);
const colours = (item: { color: string; ink: string } | null | undefined) => (item ? { "--find": item.color, "--find-ink": item.ink } : {}) as CSSProperties;
const address = () => decodeURIComponent(window.location.hash.slice(1)) || null;
/** How far under the top of a line its letters stand. */
const baseline = (line: HTMLElement) => {
  const mark = document.createElement("span"); mark.style.cssText = "display:inline-block;width:0;height:0"; line.prepend(mark);
  const from = mark.getBoundingClientRect().bottom - line.getBoundingClientRect().top; mark.remove();
  return from;
};
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The sections of the page, and a room where each object opens one of them. */
export function Room({ children }: { children: ReactNode }) {
  const router = useRouter(), view = useView();
  const canvas = useRef<HTMLCanvasElement>(null), tag = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null), title = useRef<HTMLParagraphElement>(null);
  const scene = useRef<Scene | null>(null), back = useRef<HTMLElement | null>(null);
  const [share, setShare] = useState(0);
  const [stage, setStage] = useState<"dark" | "lit">("dark");
  const [open, setOpen] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  /** The objects no longer light up by themselves, and the line of help is no longer needed. */
  const [played, setPlayed] = useState(false), [opened, setOpened] = useState(false);
  /** The reader has begun to play, perhaps by pointing at the year of an object. */
  const play = useCallback((name: string | null = null) => { setPlayed(true); setHint(name); }, []);
  const inRoom = view === "room", place = finds.findIndex(find => find.id === open), shown = about(over ?? hint);

  /** When the sheet was last closed. */
  const closed = useRef(-Infinity);
  const section = useCallback((name: string) => list.current?.querySelector<HTMLElement>(`[data-find="${CSS.escape(name)}"]`) ?? null, []);
  const go = useCallback((name: string | null) => {
    if (name === address()) return;
    if (!name) closed.current = performance.now();
    window.history.pushState(null, "", name ? `#${name}` : window.location.pathname + window.location.search);
    setOpen(name && section(name) ? name : null);
  }, [section]);

  // Coming from another page of the site, the script of the first view has not run. Going to another page, nothing of the room must stay.
  useBrowserLayoutEffect(() => {
    if (chosenView() === "room" && document.documentElement.dataset.view !== "room" && !/bot|crawl|spider|preview/i.test(navigator.userAgent)) setView("room", false);
    return () => setView("page", false);
  }, []);

  // The address says which find is open, so that it can be shared and the back button works.
  useEffect(() => {
    if (!inRoom) { setOpen(null); return; }
    const read = () => { const name = address(); setOpen(name && section(name) ? name : null); };
    const follow = (event: MouseEvent) => {
      // The second half of a double click on "Back to the room" would land on what was under the sheet.
      if (event.detail > 1 && performance.now() - closed.current < 600) { event.preventDefault(); event.stopPropagation(); return; }
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || link.target === "_blank") return;
      if (link.origin !== window.location.origin || link.pathname !== window.location.pathname) return;
      event.preventDefault(); event.stopPropagation();
      go(link.hash ? decodeURIComponent(link.hash.slice(1)) : null);
    };
    read();
    window.addEventListener("popstate", read); window.addEventListener("hashchange", read); document.addEventListener("click", follow, true);
    return () => { window.removeEventListener("popstate", read); window.removeEventListener("hashchange", read); document.removeEventListener("click", follow, true); };
  }, [inRoom, go, section]);

  useEffect(() => {
    const surface = canvas.current, label = tag.current, words = title.current;
    if (!inRoom || !surface || !label) return;
    const leave = new AbortController(), began = performance.now();
    let built: Scene | null = null, wait = 0;
    const seen = (() => { try { return sessionStorage.getItem("room") === "seen"; } catch { return false; } })();
    void (async () => {
      try {
        const { createRoom } = await insist(() => import("./scene"));
        leave.signal.throwIfAborted();
        built = await createRoom(surface, label, {
          progress: setShare, over: setOver, grab: () => play(), lost: () => setView("page", false),
          pick: name => { play(); if (name === "mug") router.push("/about"); else go(name); },
        }, leave.signal);
        if (leave.signal.aborted) { built.stop(); return; }
        scene.current = built; surface.dataset.ready = "true";
        const direct = seen || !!address();
        wait = window.setTimeout(() => {
          built?.wake(direct); setStage("lit");
          // The first time, the title flies to its place on the wall.
          if (built && words) {
            const to = built.words(), box = words.getBoundingClientRect(), scale = to.size / parseFloat(getComputedStyle(words).fontSize);
            if (direct) words.style.transition = "opacity .35s";
            else words.style.transform = `translate(${to.left - box.left}px, ${to.baseline - box.top - baseline(words) * scale}px) scale(${scale})`;
          }
          try { sessionStorage.setItem("room", "seen"); } catch { /* It will simply be shown again. */ }
        }, direct ? 0 : Math.max(500, 2600 - (performance.now() - began)));
      } catch (reason) {
        if (leave.signal.aborted) return;
        console.error(reason);
        setView("page", false);
      }
    })();
    return () => { leave.abort(); window.clearTimeout(wait); built?.stop(); scene.current = null; delete surface.dataset.ready; words?.removeAttribute("style"); setStage("dark"); setShare(0); setOver(null); setHint(null); };
  }, [inRoom, go, play, router]);

  // Show one find at a time, and take the camera to its object.
  useBrowserLayoutEffect(() => {
    const panel = list.current;
    if (!panel || !inRoom) return;
    const show = (name: string | null) => { for (const item of panel.querySelectorAll<HTMLElement>(":scope > [data-find]")) item.toggleAttribute("data-open", item.dataset.find === name); };
    const first = open ? section(open) : null;
    if (first) {
      show(open);
      // The bar on top continues the colours of the section.
      const { backgroundColor, color } = getComputedStyle(first);
      panel.style.setProperty("--sheet", backgroundColor); panel.style.setProperty("--sheet-ink", color);
      panel.scrollTop = 0;
      if (!back.current && document.activeElement instanceof HTMLElement && document.activeElement !== document.body) back.current = document.activeElement;
      panel.focus({ preventScroll: true });
      // Going back or forward, the browser takes the focus away a moment later.
      const again = window.setTimeout(() => { if (document.activeElement === document.body) panel.focus({ preventScroll: true }); }, 80);
      return () => window.clearTimeout(again);
    } else {
      panel.querySelectorAll("video").forEach(video => video.pause());
      back.current?.focus({ preventScroll: true }); back.current = null;
      // The find stays in the sheet while it slides away.
      const empty = window.setTimeout(() => show(null), 700);
      return () => window.clearTimeout(empty);
    }
  }, [open, inRoom, section]);
  useEffect(() => {
    const panel = list.current;
    if (!scene.current || !panel || stage === "dark") return;
    const measure = () => {
      const top = parseFloat(getComputedStyle(panel).paddingTop) || 0, wide = panel.offsetWidth < window.innerWidth - 2;
      scene.current?.covered(wide ? panel.offsetWidth : 0, wide ? 0 : panel.offsetHeight - top);
    };
    measure();
    scene.current.look(open);
    window.dispatchEvent(new CustomEvent("rx-open", { detail: open }));
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, stage]);
  useEffect(() => { scene.current?.hint(hint); }, [hint, stage]);

  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape" && !event.defaultPrevented && !document.fullscreenElement) go(null); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, go]);

  // The chair of the room breaks when its section asks for it.
  useEffect(() => {
    const listen = (event: Event) => scene.current?.breakChair((event as CustomEvent<boolean>).detail);
    window.addEventListener("rx-chair", listen);
    return () => window.removeEventListener("rx-chair", listen);
  }, []);

  useEffect(() => { if (open) { play(); setOpened(true); } }, [open, play]);

  // While nobody touches anything, the objects light up one after another, in the order of the years.
  useEffect(() => {
    if (!inRoom || stage === "dark" || open || played) return;
    let next = 0, timer = window.setTimeout(function step() {
      setHint(finds[next % finds.length].id); next++;
      timer = window.setTimeout(step, 2100);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [inRoom, stage, open, played]);
  // On a narrow screen the row of years follows the object that is lit or open.
  const years = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const row = years.current, year = row?.children[finds.findIndex(find => find.id === (open ?? hint))];
    if (!row || !year) return;
    const box = year.getBoundingClientRect();
    row.scrollBy({ left: box.left + box.width / 2 - row.getBoundingClientRect().left - row.clientWidth / 2, behavior: "smooth" });
  }, [open, hint]);

  return (
    <>
      <div className="rx-room" data-stage={stage} data-open={open ? "true" : undefined} aria-hidden={inRoom ? undefined : true}>
        {/* Every visit starts with a new canvas, because the old one keeps the settings of the last picture drawn on it. */}
        <canvas key={inRoom ? "room" : "page"} ref={canvas} role="img" aria-label="A study at night during a storm. On the desk, the walls and the shelf there are nine objects, one for each find. The same finds are in the list of years below." />
        <div className="rx-room-open"><p ref={title} role="heading" aria-level={1}>Old manuscripts,<br /> read with AI</p><p>I use AI to search digitised archives, read old handwriting and test what the books say against the original documents.</p><i style={{ transform: `scaleX(${stage === "lit" ? 1 : share})` }} /></div>
        <div ref={tag} className="rx-tag" data-on={!!shown && !open && stage === "lit"} style={colours(shown)} aria-hidden="true">{shown?.year ? <em>{shown.year}</em> : null}<strong>{shown?.title}</strong></div>
        <nav className="rx-years" aria-label="Finds by year">
          <p data-on={!opened}><span>Touch any object. Each one opens a find.</span><span>Drag to look around. Touch any object.</span></p>
          <ol ref={years} onPointerDown={event => play(event.pointerType === "mouse" ? hint : null)}>{finds.map(find => (
            <li key={find.id}><a href={`#${find.id}`} style={colours(find)} aria-current={open === find.id ? "true" : undefined} data-lit={(over ?? hint) === find.id}
              onPointerEnter={event => { if (event.pointerType === "mouse") play(find.id); }} onPointerLeave={() => setHint(null)} onFocus={event => { if (event.currentTarget.matches(":focus-visible")) play(find.id); }} onBlur={() => setHint(null)}>
              {find.year}<span className="sr-only">, {find.title}</span></a></li>
          ))}</ol>
        </nav>
      </div>
      <div ref={list} className="rx-list" tabIndex={-1} {...(inRoom ? { role: "region", "aria-label": about(open)?.title ?? "Find", "data-open": open ? "true" : undefined } : {})}>
        <div className="rx-sheet-bar">
          {place < 0 ? <span /> : <div>
            <a href={`#${finds[(place + finds.length - 1) % finds.length].id}`}><ArrowLeft size={18} aria-hidden="true" /><span className="sr-only">Previous find, </span>{finds[(place + finds.length - 1) % finds.length].year}</a>
            <a href={`#${finds[(place + 1) % finds.length].id}`}><span className="sr-only">Next find, </span>{finds[(place + 1) % finds.length].year}<ArrowRight size={18} aria-hidden="true" /></a>
          </div>}
          <button type="button" onClick={() => go(null)} aria-label="Back to the room"><span>Back<span> to the room</span></span><X size={20} aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </>
  );
}
