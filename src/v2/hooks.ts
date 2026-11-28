import { useEffect, useState, type RefObject } from "react";

/**
 * Id of the section currently crossing the reading line (45% down the viewport).
 * Between tracked sections it keeps the last one, and at the very bottom of the page
 * it reports the last id, since a short final section never reaches the line.
 * `ids` must be a stable array.
 */
export function useSectionInView(ids: readonly string[], enabled = true) {
  const [inView, setInView] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null);
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setInView(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const node of nodes) observer.observe(node);

    const last = nodes[nodes.length - 1]!.id;
    const onScroll = () => {
      const bottom = window.innerHeight + window.scrollY;
      if (bottom >= document.documentElement.scrollHeight - 2) setInView(last);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ids, enabled]);

  return enabled ? inView : null;
}

/**
 * Becomes true the first time `ref`'s element is a third of the way into view, and stays
 * true. Starts true when the visitor prefers reduced motion, so nothing waits to appear.
 */
export function useSeenOnce<T extends Element>(ref: RefObject<T | null>) {
  const [seen, setSeen] = useState(
    () =>
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const node = ref.current;
    if (seen || !node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, seen]);

  return seen;
}
