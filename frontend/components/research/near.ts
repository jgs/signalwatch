import { useEffect, useState, type RefObject } from "react";

/** Whether an element is on the screen, or within a margin of it. With `once`, it stays true after the first time. */
export function useNear(target: RefObject<Element | null>, margin = "0px", once = false) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!target.current) return;
    const watch = new IntersectionObserver(([entry]) => { setNear(entry.isIntersecting); if (once && entry.isIntersecting) watch.disconnect(); }, { rootMargin: margin });
    watch.observe(target.current);
    return () => watch.disconnect();
  }, [target, margin, once]);
  return near;
}
