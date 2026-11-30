// A thin, typed door to the sakuga-vfx core (window.SakugaFX, MIT,
// github.com/finktheartist/sakuga-vfx). Effects are drawn in page
// coordinates on the core's one canvas; with reduced motion they no-op.

type Effect = (x: number, y: number, o?: Record<string, unknown>) => void;
type Box = { x: number; y: number; w: number; h: number };
type Fx = Record<
  "burst" | "shards" | "puff" | "slash" | "lines" | "ticks" | "kira",
  Effect
> & {
  P: Record<string, unknown>;
  at: (el: Element, fx?: number, fy?: number) => Box;
  later: (ms: number, f: () => void) => void;
  sfx: (word: string, x: number, y: number, o?: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    SakugaFX?: Fx;
    dataLayer?: unknown[];
  }
}

const INK = "#0c0a09";
const WHITE = "#fffdf7";

/** The core, re-inked to this page: paper, ink and the current accent. */
export function fx(): Fx | undefined {
  const core = window.SakugaFX;
  if (!core) return undefined;
  const accent = getComputedStyle(document.documentElement)
    .getPropertyValue("--accent")
    .trim();
  Object.assign(core.P, {
    fill: WHITE,
    shade: "#cfc6b3",
    line: INK,
    ink: INK,
    accent,
    sfx: [INK, WHITE],
  });
  return core;
}

/** The button's impact frame, for a link: invert, burst, crystals, ドン. */
export function impact(el: HTMLElement) {
  const f = fx();
  if (!f) return;
  const c = f.at(el);
  el.classList.add("inv");
  f.later(190, () => el.classList.remove("inv"));
  f.burst(c.x, c.y, { r: 86, spikes: 17, life: 0.48 });
  f.shards(c.x, c.y, { n: 11, speed: 260, size: 9, life: 0.95, arc: 6.28, grav: 300 });
  for (const dx of [-1, 1]) {
    f.puff(c.x + dx * (c.w / 2 + 6), c.y, { size: 14, vx: dx * 46, vy: -20 });
  }
  f.sfx("don", c.x + 10, c.y - 84, { size: 170, rot: -0.12, life: 1.05, col: WHITE, edge: INK });
}

/** Every contact click is a lead. */
export function lead(channel: string) {
  (window.dataLayer ??= []).push({ event: "generate_lead", channel });
}

export function saveData() {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}
