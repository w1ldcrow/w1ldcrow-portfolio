"use client";

import type { ReactNode } from "react";
import { impact, lead } from "../_lib/fx";

export default function ImpactLink({
  href,
  channel,
  alt,
  children,
}: {
  href: string;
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
