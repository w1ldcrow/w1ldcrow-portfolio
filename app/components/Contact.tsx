"use client";

import { useRef } from "react";
import { lead } from "../_lib/fx";
import { me } from "../_lib/site";
import ImpactLink from "./ImpactLink";

type Toast = HTMLElement & { show?: (text: string) => void };

export default function Contact() {
  const toastRef = useRef<Toast | null>(null);

  async function copy() {
    lead("email_copy");
    try {
      await navigator.clipboard.writeText(me.email);
      toastRef.current?.show?.("Email copied");
    } catch {
      toastRef.current?.show?.(me.email);
    }
  }

  return (
    <section id="contact" className="contact">
      <p className="chapter" data-reveal>
        <b lang="ja">最終話</b> Final chapter
      </p>
      <h2 data-reveal>Let’s meet.</h2>
      <div className="contact-actions" data-reveal>
        <ImpactLink href={`mailto:${me.email}`} channel="email">
          Email me
        </ImpactLink>
        <sakuga-button variant="secondary" onClick={copy}>
          Copy email
        </sakuga-button>
        <ImpactLink href={me.linkedin} channel="linkedin" alt>
          LinkedIn
        </ImpactLink>
        <ImpactLink href={me.github} channel="github" alt>
          GitHub
        </ImpactLink>
        <sakuga-tooltip text={`${me.location} · UTC−3`} label="Where I am" />
      </div>
      <sakuga-toast ref={toastRef} />
      <footer>
        <p>
          © {new Date().getFullYear()} {me.name} · @{me.handle}
        </p>
      </footer>
    </section>
  );
}
