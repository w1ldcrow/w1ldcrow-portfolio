"use client";

import type { ReactNode } from "react";
import { impact, lead } from "../_lib/fx";

/** A link that lands like the sakuga button: impact frame, burst and ドン. */
export default function ImpactLink({
  href,
  channel,
  alt,
  children,
}: {
  href: string;
  /** Set on contact and project links: the click counts as a lead. */
  channel?: string;
  alt?: boolean;
  children: ReactNode;
}) {
  const external = href.startsWith("http");
  return (
    <a
      className={alt ? "btn btn-alt" : "btn"}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={(e) => {
        impact(e.currentTarget);
        if (channel) lead(channel);
      }}
    >
      {children}
    </a>
  );
}
