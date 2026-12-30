"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { archive, count, finds, front, inArchive } from "@/lib/finds";
import { insist } from "./insist";
import type { Room as Scene } from "./scene";
import { chosenView, setView, useView } from "./view";

/** The sections that the page doesn't have. In the room, their objects are there too. */
const Archived = dynamic(() => insist(() => import("@/components/finds/archived")), { ssr: false });
/** What the other objects open. */
const others: Record<string, { title: string; color: string; ink: string }> = {
  archive: { title: "The archive", color: "#ead9b2", ink: "#14130f" },
  method: { title: "How I work", color: "#f0b93a", ink: "#14130f" },
  contact: { title: "Know a source I missed?", color: "#1c3bdb", ink: "#fff" },
  oxford: { title: "A correction in Oxford’s Bactrian corpus", color: "#fff", ink: "#14130f" },
  vision: { title: "I also build computer vision", color: "#fff", ink: "#14130f" },
  mug: { title: "About me", color: "#fff", ink: "#14130f" },
  lamp: { title: "Switch the lamp", color: "#fff", ink: "#14130f" },
};
const about = (name: string | null) => finds.find(find => find.id === name) ?? (name ? { year: "", ...others[name] } : null);
/** The row below the picture: the finds of the page and the cabinet with the rest. */
const row = [...front, { id: "archive", year: "Archive", ...others.archive }];
const inRow = (item: string, name: string | null) => item === name || (item === "archive" && inArchive(name));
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
  const scene = useRef<Scene | null>(null), back = useRef<HTMLElement | null>(null), acts = useRef<Record<string, number>>({});
  const [share, setShare] = useState(0);
  const [stage, setStage] = useState<"dark" | "lit">("dark");
  const [open, setOpen] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  /** The objects no longer light up by themselves, and the line of help is no longer needed. */
  const [played, setPlayed] = useState(false), [opened, setOpened] = useState(false);
  /** The reader has begun to play, perhaps by pointing at the year of an object. */
  const play = useCallback((name: string | null = null) => { setPlayed(true); setHint(name); }, []);
  const [arrived, setArrived] = useState(false);
  const inRoom = view === "room", shown = about(over ?? hint), group = inArchive(open) ? archive : front, place = group.findIndex(find => find.id === open);
  /** The find whose section can already be shown. */
  const sheet = inArchive(open) && !arrived ? null : open;
  const beside = (by: number) => group[(place + by + group.length) % group.length];

  /** When the sheet was last closed. */
  const closed = useRef(-Infinity);
  const section = useCallback((name: string) => list.current?.querySelector<HTMLElement>(`[data-find="${CSS.escape(name)}"]`) ?? null, []);
  const enter = useCallback((name: string | null) => setOpen(name && (inArchive(name) || section(name)) ? name : null), [section]);
  const go = useCallback((name: string | null) => {
    if (name === address()) return;
    if (!name) closed.current = performance.now();
    window.history.pushState(null, "", name ? `#${name}` : window.location.pathname + window.location.search);
    enter(name);
  }, [enter]);

  // Coming from another page of the site, the script of the first view has not run. Going to another page, nothing of the room must stay.
  useBrowserLayoutEffect(() => {
    const { dataset } = document.documentElement, late = "late" in dataset;
    dataset.live = ""; delete dataset.late;
    // Somebody who has waited so long is already reading the page.
    if (!late && chosenView() === "room" && dataset.view !== "room" && !/bot|crawl|spider|preview/i.test(navigator.userAgent)) setView("room", false);
    return () => setView("page", false);
  }, []);

  // The address says which find is open, so that it can be shared and the back button works.
  useEffect(() => {
    if (!inRoom) { setOpen(null); return; }
    const read = () => enter(address());
    const follow = (event: MouseEvent) => {
      // The second half of a double click on "Back to the room" would land on what was under the sheet.
      if (event.detail > 1 && performance.now() - closed.current < 600) { event.preventDefault(); event.stopPropagation(); return; }
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || link.target === "_blank") return;
      const kept = link.pathname === "/archive";
      if (link.origin !== window.location.origin || (!kept && link.pathname !== window.location.pathname)) return;
      event.preventDefault(); event.stopPropagation();
      go(link.hash ? decodeURIComponent(link.hash.slice(1)) : kept ? "archive" : null);
    };
    read();
    window.addEventListener("popstate", read); window.addEventListener("hashchange", read); document.addEventListener("click", follow, true);
    return () => { window.removeEventListener("popstate", read); window.removeEventListener("hashchange", read); document.removeEventListener("click", follow, true); };
  }, [inRoom, go, enter]);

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
        for (const [find, value] of Object.entries(acts.current)) built.act(find, value);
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
    const first = sheet ? section(sheet) : null;
    if (first) {
      show(sheet);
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
  }, [sheet, inRoom, section]);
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

  // Some objects do what the reader does in their section. The chair breaks, the booklet flies to London, the earthquake shakes the desk.
  useEffect(() => {
    const chair = (event: Event) => scene.current?.breakChair((event as CustomEvent<boolean>).detail);
    const act = (event: Event) => { const { find, value } = (event as CustomEvent<{ find: string; value: number }>).detail; acts.current[find] = value; scene.current?.act(find, value); };
    window.addEventListener("rx-chair", chair); window.addEventListener("rx-act", act);
    return () => { window.removeEventListener("rx-chair", chair); window.removeEventListener("rx-act", act); };
  }, []);

  useEffect(() => { if (open) { play(); setOpened(true); } }, [open, play]);

  // While nobody touches anything, the objects light up one after another, the latest find first.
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
    const line = years.current, year = line?.children[row.findIndex(item => inRow(item.id, open ?? hint))];
    if (!line || !year) return;
    const box = year.getBoundingClientRect();
    line.scrollBy({ left: box.left + box.width / 2 - line.getBoundingClientRect().left - line.clientWidth / 2, behavior: "smooth" });
  }, [open, hint]);

  return (
    <>
      <div className="rx-room" data-stage={stage} data-open={open ? "true" : undefined} aria-hidden={inRoom ? undefined : true}>
        {/* Every visit starts with a new canvas, because the old one keeps the settings of the last picture drawn on it. */}
        <canvas key={inRoom ? "room" : "page"} ref={canvas} role="img" aria-label={`A study at night during a storm. On the desk, the walls and the shelf there are ${count(finds).toLowerCase()} objects, one for each find, and a red cabinet with the archive. The finds are also in the list of years below.`} />
        <div className="rx-room-open"><p ref={title} role="heading" aria-level={1}>Old manuscripts,<br /> read with AI</p><p>I use AI to search digitised archives, read old handwriting and test what the books say against the original documents.</p><i style={{ transform: `scaleX(${stage === "lit" ? 1 : share})` }} /></div>
        <div ref={tag} className="rx-tag" data-on={!!shown && !open && stage === "lit"} style={colours(shown)} aria-hidden="true">{shown?.year ? <em>{shown.year}</em> : null}<strong>{shown?.title}</strong></div>
        <nav className="rx-years" aria-label="Finds by year">
          <p data-on={!opened}><span>Touch any object. Each one opens a find.</span><span>Drag to look around. Touch any object.</span></p>
          <ol ref={years} onPointerDown={event => play(event.pointerType === "mouse" ? hint : null)}>{row.map(find => (
            <li key={find.id}><a href={`#${find.id}`} style={colours(find)} aria-current={inRow(find.id, open) ? "true" : undefined} data-lit={inRow(find.id, over ?? hint)}
              onPointerEnter={event => { if (event.pointerType === "mouse") play(find.id); }} onPointerLeave={() => setHint(null)} onFocus={event => { if (event.currentTarget.matches(":focus-visible")) play(find.id); }} onBlur={() => setHint(null)}>
              {find.year}{find.id === "archive" ? null : <span className="sr-only">, {find.title}</span>}</a></li>
          ))}</ol>
        </nav>
      </div>
      <div ref={list} className="rx-list" tabIndex={-1} {...(inRoom ? { role: "region", "aria-label": about(open)?.title ?? "Find", "data-open": sheet ? "true" : undefined } : {})}>
        <div className="rx-sheet-bar" data-kept={group === archive}>
          {place < 0 ? <span /> : <div>
            {group === archive ? <a href="#archive">Archive</a> : null}
            <a href={`#${beside(-1).id}`}><ArrowLeft size={18} aria-hidden="true" /><span className="sr-only">Previous find, </span><span>{beside(-1).year}</span></a>
            <a href={`#${beside(1).id}`}><span className="sr-only">Next find, </span><span>{beside(1).year}</span><ArrowRight size={18} aria-hidden="true" /></a>
          </div>}
          <button type="button" onClick={() => go(null)} aria-label="Back to the room"><span>Back<span> to the room</span></span><X size={20} aria-hidden="true" /></button>
        </div>
        {children}
        {inRoom && (stage === "lit" || inArchive(open)) ? <Archived arrived={setArrived} /> : null}
      </div>
    </>
  );
}
