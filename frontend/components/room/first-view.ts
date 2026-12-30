import { archive } from "@/lib/finds";

/**
 * Chooses between the room and the page before anything is painted, so that the reader never sees one turn into the other.
 * Readers who ask for less motion, search engines and browsers without WebGL 2 get the page.
 * The page doesn't have the finds of the archive, so an old address of one of them goes to the page of the archive.
 */
export const firstView = `(function(){var w=window,l=location,k=null;try{k=localStorage.getItem("view")}catch(e){}
if("WebGL2RenderingContext" in w&&"DecompressionStream" in w&&!/bot|crawl|spider|preview/i.test(navigator.userAgent)&&(k?k==="room":!w.matchMedia("(prefers-reduced-motion: reduce)").matches))document.documentElement.dataset.view="room";
else if(${JSON.stringify(archive.map(({ id }) => id))}.indexOf(l.hash.slice(1))>=0)l.replace("/archive"+l.hash)})()`;
