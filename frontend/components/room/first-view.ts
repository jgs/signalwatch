import { archive } from "@/lib/finds";

/**
 * Chooses between the room and the page before anything is painted, so that the reader never sees one turn into the other.
 * Readers who ask for less motion, search engines and browsers without WebGL 2 get the page.
 * The page doesn't have the finds of the archive, so an old address of one of them goes to the page of the archive.
 * The room is only a dark wall until the programs arrive. If one of them fails or fifteen seconds go by, the page, which can be read without them, takes its place.
 */
export const firstView = `(function(){var w=window,l=location,d=document.documentElement.dataset,k=null;
function page(){delete d.view;if(${JSON.stringify(archive.map(({ id }) => id))}.indexOf(l.hash.slice(1))>=0)l.replace("/archive"+l.hash)}
function late(){if(!("live" in d)){d.late="";page()}}
try{k=localStorage.getItem("view")}catch(e){}
if("WebGL2RenderingContext" in w&&"DecompressionStream" in w&&!/bot|crawl|spider|preview/i.test(navigator.userAgent)&&(k?k==="room":!w.matchMedia("(prefers-reduced-motion: reduce)").matches)){d.view="room";
w.addEventListener("error",function(e){var s=e.target;if(s&&s.tagName==="SCRIPT"&&s.src.indexOf("/_next/")>0)late()},true);setTimeout(late,15000)}
else page()})()`;
