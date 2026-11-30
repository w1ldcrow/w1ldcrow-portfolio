"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * One row of cards that passes on its own and by the arrows. It is a native
 * horizontal scroller with snap points, so touch, trackpad and keyboard
 * work without any of this script.
 */
export default function Carousel({ label, children }: { label: string; children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement | null>(null);

  function step(dir: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.firstElementChild as HTMLElement | null;
    const by = (card?.offsetWidth ?? track.clientWidth) + parseFloat(getComputedStyle(track).columnGap || "0");
    const end = track.scrollWidth - track.clientWidth - 4;
    // Past either end it wraps around.
    if (dir > 0 && track.scrollLeft >= end) track.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: end, behavior: "smooth" });
    else track.scrollBy({ left: dir * by, behavior: "smooth" });
  }

  // Auto-pass while on screen, unless the visitor is on it or wants less motion.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = track.parentElement!;
    let held = false;
    let seen = false;
    const hold = () => (held = true);
    const release = () => (held = false);
    const events: [string, () => void][] = [
      ["pointerenter", hold],
      ["pointerleave", release],
      ["focusin", hold],
      ["focusout", release],
      ["touchstart", hold],
    ];
    for (const [type, fn] of events) root.addEventListener(type, fn, { passive: true });
    const watch = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting), { threshold: 0.4 });
    watch.observe(root);
    const timer = setInterval(() => {
      if (seen && !held && !document.hidden && !document.querySelector("dialog[open]")) step(1);
    }, 3200);
    return () => {
      clearInterval(timer);
      watch.disconnect();
      for (const [type, fn] of events) root.removeEventListener(type, fn);
    };
  }, []);

  return (
    <div className="carousel" role="group" aria-label={label}>
      <ul ref={trackRef} className="cards" tabIndex={0}>
        {children}
      </ul>
      <div className="carousel-arrows">
        <button type="button" aria-label="Previous projects" onClick={() => step(-1)}>
          ←
        </button>
        <button type="button" aria-label="Next projects" onClick={() => step(1)}>
          →
        </button>
      </div>
    </div>
  );
}
