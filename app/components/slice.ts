import gsap from "gsap";
import { fx } from "../_lib/fx";
import { crossing, halves, type Point } from "../_lib/slice";

const SPEED = 0.9; // px per ms: above a browsing hover, below a flick
const LENGTH = 0.45; // of the cover's height: grazing a corner is not a cut
const REACH = 0.8; // of the same: enough to cut before the stroke leaves

/** The cover's box at rest. The hover lift moves it, its card stays put. */
function restBox(cover: HTMLElement) {
  const card = cover.parentElement!.getBoundingClientRect();
  return {
    left: card.left + cover.offsetLeft,
    top: card.top + cover.offsetTop,
    width: cover.offsetWidth,
    height: cover.offsetHeight,
  };
}

/**
 * A fast swipe of the mouse across a project cover cuts it in two along the
 * stroke. The halves fall, then the cover is inked again. Clicks still open
 * the card. Returns the teardown.
 */
export function sliceCovers(root: HTMLElement): () => void {
  const covers = [...root.querySelectorAll<HTMLElement>(".card-cover")];
  const entries = new Map<HTMLElement, { at: Point; time: number }>();
  const pieces = new Set<HTMLElement>();
  let calm: ReturnType<typeof setTimeout> | undefined;
  let last: { at: Point; time: number } | null = null;

  function cut(cover: HTMLElement, p: Point, q: Point) {
    const box = restBox(cover);
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const along = { x: (q.x - p.x) / len, y: (q.y - p.y) / len };

    const f = fx();
    const x = box.left + (p.x + q.x) / 2;
    const y = box.top + (p.y + q.y) / 2;
    if (f) {
      f.slash(x, y, { len: len * 0.75, ang: Math.atan2(along.y, along.x), thick: 22, col: String(f.P.accent) });
      f.shards(x, y, { n: 12, speed: 320, size: 8, arc: 6.28, grav: 420 });
      f.sfx("shu", x + 20, y - box.height * 0.55, { size: 150, rot: -0.12, col: "#fffdf7", edge: "#0c0a09" });
    }

    // The margin keeps the hard shadow, drawn outside the box, on the halves.
    halves(box.width + 9, box.height + 10, p, q).forEach((poly, i) => {
      const piece = cover.cloneNode(true) as HTMLElement;
      for (const img of piece.querySelectorAll("img")) {
        img.loading = "eager";
        img.decoding = "sync";
      }
      piece.ariaHidden = "true";
      Object.assign(piece.style, {
        position: "absolute",
        left: `${box.left + window.scrollX}px`,
        top: `${box.top + window.scrollY}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        margin: "0",
        zIndex: "46",
        overflow: "visible",
        pointerEvents: "none",
        transition: "none",
        clipPath: `polygon(${poly.map((c) => `${c.x}px ${c.y}px`).join(",")})`,
      });
      document.body.append(piece);
      pieces.add(piece);
      // Apart across the stroke, carried a little along it, then down.
      const sign = i === 0 ? 1 : -1;
      const away = { x: -along.y * sign, y: along.x * sign };
      gsap
        .timeline({
          delay: 0.07,
          onComplete: () => {
            piece.remove();
            pieces.delete(piece);
          },
        })
        .to(piece, { x: away.x * 130 + along.x * 70, rotate: sign * 24, duration: 1, ease: "power1.out" }, 0)
        .to(piece, { y: away.y * 40 - 46, duration: 0.24, ease: "power2.out" }, 0)
        .to(piece, { y: 620, duration: 0.76, ease: "power2.in" }, 0.24)
        .to(piece, { opacity: 0, duration: 0.2 }, 0.8);
    });

    Object.assign(cover.style, { visibility: "hidden", transition: "none" });
    gsap.fromTo(
      cover,
      { scale: 0.7, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        delay: 0.95,
        duration: 0.28,
        ease: "back.out(2)",
        immediateRender: false,
        onStart: () => {
          cover.style.visibility = "";
        },
        clearProps: "transform,opacity,transition",
        onComplete: () => {
          delete cover.dataset.cut;
        },
      },
    );
    cover.dataset.cut = "";
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.buttons) {
      last = null;
      entries.clear();
      return;
    }
    const now = { at: { x: e.clientX, y: e.clientY }, time: e.timeStamp };
    const from = last;
    last = now;
    if (!from) return;
    const pace =
      Math.hypot(now.at.x - from.at.x, now.at.y - from.at.y) / Math.max(1, now.time - from.time);
    const swift = pace > SPEED / 2;
    // A swipe is not a hover: the covers hold still under it.
    if (swift) {
      root.dataset.swipe = "";
      clearTimeout(calm);
      calm = setTimeout(() => delete root.dataset.swipe, 180);
    }
    for (const cover of covers) {
      if (cover.dataset.cut !== undefined) continue;
      const box = restBox(cover);
      const local = (p: Point) => ({ x: p.x - box.left, y: p.y - box.top });
      const a = local(from.at);
      const b = local(now.at);
      const hit = crossing(a, b, box.width, box.height);
      if (!hit || !swift) {
        entries.delete(cover);
        continue;
      }
      const point = (t: number) => ({
        at: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
        time: from.time + (now.time - from.time) * t,
      });
      // A stroke starts at the edge, or inside where the mouse takes off.
      const entry = entries.get(cover) ?? point(hit[0]);
      entries.set(cover, entry);
      const left = hit[1] < 1;
      if (left) entries.delete(cover);
      const exit = point(hit[1]);
      const len = Math.hypot(exit.at.x - entry.at.x, exit.at.y - entry.at.y);
      const speed = len / Math.max(1, exit.time - entry.time);
      if (speed > SPEED && len > box.height * (left ? LENGTH : REACH)) {
        entries.delete(cover);
        cut(cover, entry.at, exit.at);
      }
    }
  };
  // A scroll moves the covers under the pointer: that is not a stroke.
  const reset = () => {
    last = null;
    entries.clear();
  };
  root.addEventListener("pointermove", onMove, { passive: true });
  root.addEventListener("pointerleave", reset);
  root.addEventListener("scroll", reset, { passive: true, capture: true });
  window.addEventListener("scroll", reset, { passive: true });
  return () => {
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", reset);
    root.removeEventListener("scroll", reset, { capture: true });
    window.removeEventListener("scroll", reset);
    clearTimeout(calm);
    delete root.dataset.swipe;
    gsap.killTweensOf([...covers, ...pieces]);
    for (const cover of covers) {
      gsap.set(cover, { clearProps: "transform,opacity,transition,visibility" });
      delete cover.dataset.cut;
    }
    for (const piece of pieces) piece.remove();
  };
}
