"use client";

import Image from "next/image";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import shots from "../_lib/shots.json";
import { projects, type Project } from "../_lib/site";
import Carousel from "./Carousel";
import ImpactLink from "./ImpactLink";
import { sliceCovers } from "./slice";

const SHOTS = shots as unknown as Record<string, [name: string, width: number, height: number][]>;

/**
 * The project row. A card opens a modal with the project's summary and a
 * strip of screenshots; the way out to the live project is inside it. A fast
 * mouse swipe cuts the covers (./slice.ts).
 */
export default function Projects() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  // Kept after closing, so the modal does not empty while it leaves.
  const [shown, setShown] = useState<Project>(projects[0]);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () =>
      sliceCovers(sectionRef.current!),
    );
    return () => mm.revert();
  }, []);

  function open(project: Project) {
    setShown(project);
    dialogRef.current?.showModal();
  }

  return (
    <section ref={sectionRef} id="projects" className="projects">
      <header className="section-head" data-reveal>
        <p className="chapter">
          <b lang="ja">第二話</b> Chapter 02
        </p>
        <h2>Projects</h2>
      </header>
      <Carousel label="Projects">
        {projects.map((project) => (
          <li key={project.image ?? project.name} className="card">
            <div className="card-cover">
              {project.image ? (
                <Image
                  src={`/projects/${project.image}.webp`}
                  alt=""
                  width={1200}
                  height={675}
                  sizes="(min-width: 700px) 24rem, 82vw"
                />
              ) : (
                <span lang="ja" aria-hidden>
                  {project.kanji}
                </span>
              )}
              <b>{project.kind}</b>
            </div>
            <h3>{project.name}</h3>
            <p>{project.line}</p>
            <ul className="chips">
              {project.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            {/* Stretched over the card: the whole card opens the modal. */}
            <button type="button" className="card-open" aria-haspopup="dialog" onClick={() => open(project)}>
              <span className="sr-only">Open {project.name}</span>
            </button>
          </li>
        ))}
      </Carousel>

      <dialog
        ref={dialogRef}
        className="project-modal"
        aria-labelledby="project-title"
        data-lenis-prevent
        // A click on the backdrop lands on the dialog itself.
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <article>
          <button type="button" className="modal-close" aria-label="Close" onClick={() => dialogRef.current?.close()}>
            ✕
          </button>
          <p className="chapter">
            <b>{shown.kind}</b>
          </p>
          <h3 id="project-title">{shown.name}</h3>
          <p className="modal-summary">{shown.summary}</p>
          <ul className="chips">
            {shown.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          {shown.shots ? (
            <ul className="modal-shots" tabIndex={0} aria-label={`${shown.name} screenshots`}>
              {SHOTS[shown.shots].map(([name, width, height], i) => (
                <li key={name}>
                  <Image
                    src={`/projects/shots/${name}.webp`}
                    alt={`${shown.name}, screenshot ${i + 1}`}
                    width={width}
                    height={height}
                    sizes="(min-width: 700px) 44rem, 90vw"
                  />
                </li>
              ))}
            </ul>
          ) : null}
          {shown.href ? (
            <ImpactLink href={shown.href} channel={`project_${shown.shots ?? shown.name}`}>
              Open it live ↗
            </ImpactLink>
          ) : null}
        </article>
      </dialog>
    </section>
  );
}
