"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { fx, saveData } from "../_lib/fx";
import { liquidCursor } from "./liquid";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Smooth scroll, the hero intro and exit, section reveals, panel cuts and the liquid cursor. */
export default function Motion() {
  useGSAP(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // From here GSAP owns the hide-at-rest states (the timed CSS fallback
      // only covers a page where this never ran).
      root.classList.add("gsap-ready");

      const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -64 } });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .fromTo(".hero .rise", { yPercent: 115, opacity: 1 }, { yPercent: 0, duration: 1, stagger: 0.09, clearProps: "transform" }, 0.15)
        .fromTo(".hero .rise-soft", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, clearProps: "transform" }, 0.5)
        // Built only after the intro, so scrolling back up never restores
        // the hidden intro state.
        .add(() => {
          gsap.fromTo(
            ".hero-copy, .hero-jp",
            { opacity: 1, y: 0 },
            {
              opacity: 0,
              y: -60,
              ease: "none",
              immediateRender: false,
              scrollTrigger: { trigger: ".hero", start: "top top", end: "35% top", scrub: true },
            },
          );
        });

      for (const el of gsap.utils.toArray<HTMLElement>("[data-reveal]")) {
        gsap.fromTo(
          el,
          { opacity: 0, y: 36 },
          { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", clearProps: "transform", scrollTrigger: { trigger: el, start: "top 94%", once: true } },
        );
      }
      // Panels land one after another, like frames being inked.
      ScrollTrigger.batch("[data-panel]", {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.fromTo(
            batch,
            { opacity: 0, y: 48, rotate: -1.5 },
            { opacity: 1, y: 0, rotate: 0, duration: 0.6, ease: "back.out(1.6)", stagger: 0.09, clearProps: "transform" },
          ),
      });

      return () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
        root.classList.remove("gsap-ready");
      };
    });

    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      return saveData() ? undefined : liquidCursor();
    });

    // Hovering a panel cuts it: a crescent and speed lines from sakuga-vfx.
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const panel = (e.target as Element).closest?.("[data-slash]");
      if (!panel || panel.contains(e.relatedTarget as Node | null)) return;
      const f = fx();
      if (!f) return;
      const c = f.at(panel);
      f.slash(c.x, c.y, { len: Math.min(c.w, 420) * 0.6, ang: -0.45, thick: 16, col: String(f.P.accent) });
      f.shards(c.x + c.w * 0.2, c.y - c.h * 0.2, { n: 5, speed: 220, size: 6, arc: 6.28, grav: 300 });
      f.kira(c.x + c.w / 2 - 28, c.y - c.h / 2 + 28, { r: 14 });
    };
    document.addEventListener("pointerover", onOver);
    return () => document.removeEventListener("pointerover", onOver);
  });
  return null;
}
