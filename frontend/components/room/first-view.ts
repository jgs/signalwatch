/**
 * Chooses between the room and the page before anything is painted, so that the reader never sees one turn into the other.
 * Readers who ask for less motion, search engines and browsers without WebGL 2 get the page.
 */
export const firstView = `(function(){try{var w=window,k=localStorage.getItem("view");
if("WebGL2RenderingContext" in w&&"DecompressionStream" in w&&!/bot|crawl|spider|preview/i.test(navigator.userAgent)&&(k?k==="room":!w.matchMedia("(prefers-reduced-motion: reduce)").matches))document.documentElement.dataset.view="room"}catch(e){}})()`;
