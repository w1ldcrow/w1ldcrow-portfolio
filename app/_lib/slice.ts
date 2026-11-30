export type Point = { x: number; y: number };

/** Where the segment a → b crosses a w×h box: 0..1 along it, or null. */
export function crossing(a: Point, b: Point, w: number, h: number): [enter: number, leave: number] | null {
  let enter = 0;
  let leave = 1;
  for (const [from, delta, size] of [
    [a.x, b.x - a.x, w],
    [a.y, b.y - a.y, h],
  ]) {
    if (delta === 0) {
      if (from < 0 || from > size) return null;
      continue;
    }
    const t0 = -from / delta;
    const t1 = (size - from) / delta;
    enter = Math.max(enter, Math.min(t0, t1));
    leave = Math.min(leave, Math.max(t0, t1));
  }
  return enter < leave ? [enter, leave] : null;
}

/** The two halves of a w×h box cut along the line through p and q. */
export function halves(w: number, h: number, p: Point, q: Point): [Point[], Point[]] {
  const box = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  const side = (c: Point) => (q.x - p.x) * (c.y - p.y) - (q.y - p.y) * (c.x - p.x);
  const out: [Point[], Point[]] = [[], []];
  box.forEach((c, i) => {
    const n = box[(i + 1) % 4];
    const a = side(c);
    const b = side(n);
    if (a >= 0) out[0].push(c);
    if (a <= 0) out[1].push(c);
    if (a * b < 0) {
      const t = a / (a - b);
      const cut = { x: c.x + (n.x - c.x) * t, y: c.y + (n.y - c.y) * t };
      out[0].push(cut);
      out[1].push(cut);
    }
  });
  return out;
}
