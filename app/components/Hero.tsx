"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { saveData } from "../_lib/fx";
import { me } from "../_lib/site";
import ImpactLink from "./ImpactLink";

export default function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    function measure() {
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const p = range > 1 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
      progressRef.current = p;
      section.style.setProperty("--hp", p.toFixed(4));
    }
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        section.style.setProperty("--px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        section.style.setProperty("--py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || saveData() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    let gone = false;
    afterLoadIdle().then(() => gone || seen.observe(video));
    return () => {
      gone = true;
      seen.disconnect();
      video.pause();
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const off = () => (section.dataset.fx = "off");
    if (saveData()) {
      off();
      return;
    }
    let generation = 0;
    let stop: (() => void) | null = null;
    let busy = false;
    let dead = false;
    let lost = 0;

    async function start() {
      if (stop || busy || dead || !section || !canvas) return;
      const mine = ++generation;
      busy = true;
      section.dataset.fx = "loading";
      try {
        await afterLoadIdle();
        const { startScene } = await import("./hero/scene");
        if (mine !== generation) return;
        const teardown = await startScene({
          canvas,
          getProgress: () => progressRef.current,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches,
          onReady: () => {
            if (mine === generation) section.dataset.fx = "ready";
          },
          onLost: () => {
            end();
            if (++lost <= 3) start();
            else {
              dead = true;
              off();
            }
          },
        });
        if (mine !== generation) teardown?.();
        else if (teardown) stop = teardown;
        else {
          dead = true;
          off();
        }
      } catch (error) {
        console.warn("[hero] scene failed to start", error);
        dead = true;
        off();
      } finally {
        if (mine === generation) busy = false;
      }
    }
    function end() {
      generation++;
      busy = false;
      stop?.();
      stop = null;
      if (!dead) section!.dataset.fx = "idle";
    }
    const near = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : end()),
      { rootMargin: "150% 0px" },
    );
    near.observe(section);
    return () => {
      near.disconnect();
      end();
    };
  }, []);

  return (
    <section ref={sectionRef} id="top" className="hero" data-fx="idle">
      <div className="hero-pin">
        <div className="hero-ground" aria-hidden>
          <span>龍</span>
        </div>
        <canvas ref={canvasRef} className="hero-canvas" aria-hidden />
        <div className="hero-art">
          <Image
            src="/hero/dragon-ink.webp"
            alt="Ink drawing of a coiled dragon among ribbons of cloud, Chinese school, 19th century"
            width={880}
            height={1280}
            sizes="(min-width: 768px) 40vw, 70vw"
            priority
          />
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden
            onPlaying={(e) => (e.currentTarget.dataset.on = "")}
          >
            <source src="/hero/dragons.webm" type="video/webm" />
            <source src="/hero/dragons.mp4" type="video/mp4" />
          </video>
          <canvas className="hero-reveal" aria-hidden />
        </div>
        <p className="hero-jp" aria-hidden>
          ワイルドクロウ
        </p>

        <div className="hero-copy">
          <p className="kicker rise-soft">
            <b>@{me.handle}</b> {me.role}
          </p>
          <h1>
            {me.name.split(" ").map((word) => (
              <span key={word} className="mask">
                <span className="rise">{word}</span>
              </span>
            ))}
          </h1>
          <p className="hero-line rise-soft">{me.line}</p>
          <div className="rise-soft">
            <ImpactLink href="#contact">
              Meet me now
            </ImpactLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function afterLoadIdle() {
  return new Promise<void>((resolve) => {
    const idle = () =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(() => resolve(), { timeout: 2000 })
        : setTimeout(resolve, 200);
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });
}
