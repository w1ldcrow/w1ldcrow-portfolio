import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Zen_Kaku_Gothic_New } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import Motion from "./components/Motion";
import { SITE_URL, me } from "./_lib/site";
import "./globals.css";

const display = Dela_Gothic_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});
const body = Zen_Kaku_Gothic_New({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-body",
  display: "swap",
});

const title = `${me.name} — ${me.role}`;
const description = `${me.line} ${me.about}`;

export const metadata: Metadata = {
  title,
  description,
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/", languages: { en: "/", "x-default": "/" } },
  authors: [{ name: me.name, url: SITE_URL }],
  openGraph: { title, description, url: "/", type: "profile", siteName: me.name },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#0c0a09" };

// Hide-at-rest states are scoped to this class, so content shows with JS off.
const boot = `document.documentElement.classList.add("js-anim")`;

// The sakuga-vfx controls are plain scripts, loaded as the project asks
// (script tags, not modules). Each carries the shared core; the first one
// loaded sets window.SakugaFX and the rest reuse it.
const SAKUGA = ["button", "toast", "tooltip"];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        {children}
        <Motion />
        {SAKUGA.map((name) => (
          <Script key={name} src={`/sakuga-vfx/${name}.js`} strategy="afterInteractive" />
        ))}
      </body>
    </html>
  );
}
