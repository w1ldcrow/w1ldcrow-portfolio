const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000")
).replace(/\/$/, "");

export const me = {
  name: "Hyago Bitencourt",
  handle: "w1ldcrow",
  role: "Senior Software Engineer",
  location: "Juiz de Fora, Brazil",
  line: "Software that hits like a key frame.",
  about:
    "Software engineer at Grupo DUX and co-founder of the Arcvs studio. Node.js, Next.js, Python and Solidity, from on-chain reconciliation to multi-tenant SaaS.",
  email: "hyagobitencourt@gmail.com",
  linkedin: "https://www.linkedin.com/in/w1ldcrow/",
  github: "https://github.com/w1ldcrow",
};

export type Work = {
  company: string;
  role: string;
  years: string;
  kanji: string;
  stat: string;
  statLabel: string;
  text: string;
  stack: string[];
};

export const works: Work[] = [
  {
    company: "Grupo DUX",
    role: "Software Engineer, ex Project Manager",
    years: "2021 — 2023 · 2026 — now",
    kanji: "帰",
    stat: "2+Y",
    statLabel: "building the future",
    text: "Back-end in Node, Prisma and Postgres, the app in Next 16 and React 19, Solidity contracts with Foundry. On-chain reconciliation with in-house indexers, an E2E harness, and an agent flow that patches vulnerable dependencies and opens PRs. Earlier (2021 to 2023): Project Manager, leading teams across the Philippines, Portugal, Africa and Brazil.",
    stack: ["Node.js", "Next.js", "Solidity", "PostgreSQL", "AI agents"],
  },
  {
    company: "Arcvs",
    role: "Co-Founder",
    years: "2022 — now",
    kanji: "弧",
    stat: "10+",
    statLabel: "high-end projects in production",
    text: "A software studio I started with a friend: trusted engineers who study together, pass each other work and referrals, and team up for large builds. We serve companies whose operation is physical and regulated. Apps, SaaS and landing pages in production, among them LaudoParts and Rush. LaudoParts certifies used auto parts with quality reports; Rush runs training, nutrition and assessments for personal trainers. Both are multi-tenant B2B SaaS on Next.js, Node.js, Prisma and PostgreSQL, deployed on Cloud Run.",
    stack: ["Next.js", "Prisma", "PostgreSQL", "Cloud Run"],
  },
  {
    company: "Dextino",
    role: "Full Stack Engineer",
    years: "2024 — 2026",
    kanji: "旅",
    stat: "2.5Y",
    statLabel: "shipping travel booking apps",
    text: "Prototyped, built and maintained web apps for a travel company with Next.js and Vite, tuned to Core Web Vitals, plus APIs, automations and scraping in Node.js, NestJS and Python, containerised with Docker.",
    stack: ["React", "NestJS", "Python", "Docker"],
  },
];

export const skills = [
  "TypeScript",
  "React",
  "Next.js",
  "React Native",
  "Node.js",
  "NestJS",
  "Python",
  "Prisma",
  "PostgreSQL",
  "Docker",
  "Solidity",
  "AI agents",
];

export type Project = {
  name: string;
  kind: string;
  line: string;
  tags: string[];
  image?: string;
  kanji: string;
  href?: string;
  summary: string;
  shots?: string;
};

export const projects: Project[] = [
  {
    name: "Decentral V3",
    summary:
      "Grupo DUX's fixed-yield stablecoin platform, backed by real-world invoices. Immutable, non-custodial contracts on Base, Polygon and Ethereum forward every deposit to multisig Safes; in-house indexers reconcile each movement with the ledger, and the API runs positions, coupons, KYC and the backoffice. I am the top contributor to its API and web app, and worked on the contracts.",
    shots: "decentral-v3",
    kind: "DeFi",
    line: "Stablecoin yield on immutable contracts across three chains, reconciled by in-house indexers.",
    tags: ["Solidity", "Next.js", "Indexers"],
    image: "decentral-v3",
    kanji: "鎖",
    href: "https://v3.usedecentral.com/",
  },
  {
    name: "Dreamreave",
    summary:
      "A pixel art browser survival game where items drop, get forged and sell in a player market. The server replays every run's inputs through a deterministic sim before it grants a single drop, and every trade, forge and payment runs in a locked, idempotent transaction. Sign in with a wallet, buy Crystal by Pix or USDC, and auction rare drops for USDC on Base.",
    shots: "dreamreave",
    kind: "Web3 game",
    line: "A browser survival game whose drops are forged, traded and auctioned for USDC.",
    tags: ["Next.js", "Base", "USDC"],
    image: "dreamreave",
    kanji: "奪",
    href: "https://dreamreave.com",
  },
  {
    name: "Nightmare Survivors",
    summary:
      "A pixel art top-down survival game from the world of Last Lullaby. Pick a class, outlast the horde and wake up before the Nightmare gets you. It runs entirely in the browser, with a static build for Steam.",
    shots: "nightmare-survivors",
    kind: "Game",
    line: "Pixel art survival: the skills cast themselves, you only move.",
    tags: ["Browser", "Steam", "Multiplayer"],
    image: "nightmare-survivors",
    kanji: "夢",
  },
  {
    name: "conn3ct",
    summary:
      "Voice, video, screen and text between you and your people, peer to peer. Peers meet through public Nostr relays and talk over encrypted WebRTC: no server, no accounts. Every message is signed with a P-256 key, moderation survives its owner through a signed line of succession, and it ships for the web, Windows, macOS and Linux.",
    shots: "conn3ct",
    kind: "P2P app",
    line: "Voice, video and text with no server in between, every message signed.",
    tags: ["WebRTC", "Nostr", "Electron"],
    image: "conn3ct",
    kanji: "繋",
    href: "https://conn3ct.arcvs.tech",
  },
  {
    name: "Blogs",
    summary:
      "Eleven bilingual blogs written by local Claude Code agents on a schedule. Each post goes through a writer, a fact-checker, a validator and a build before it is committed, the health blogs wait for a human, and every Sunday each blog emails its own digest. One shared core, eleven Next.js apps.",
    shots: "blogs",
    kind: "11 blogs",
    line: "Eleven bilingual blogs that agents write, fact-check and publish on schedule.",
    tags: ["AI agents", "Next.js", "Monorepo"],
    image: "blogs",
    kanji: "書",
    href: "https://gradiente.blog/en",
  },
  {
    name: "Last Lullaby",
    summary:
      "A pixel art tactical roguelike with grid battles and a branching run loop. A deterministic core engine, an Express and Prisma API that owns runs and saves, a Next.js front and an Electron shell for the Steam builds.",
    shots: "last-lullaby",
    kind: "Game",
    line: "A tactical roguelike of grid battles and branching runs.",
    tags: ["Next.js", "Electron", "Prisma"],
    image: "last-lullaby",
    kanji: "唄",
  },
  {
    name: "Pixel Loom",
    summary:
      "A small lab for animating pixel art with code and a tiny language model. Puppets cut from each sprite draw the key poses, and a 45M-parameter decoder trained from scratch on palette codes draws the frames in between.",
    shots: "pixel-loom",
    kind: "AI",
    line: "A 45M-parameter model, trained from scratch, that draws pixel art in-betweens.",
    tags: ["Python", "Transformer", "Pixel art"],
    image: "pixel-loom-frames",
    kanji: "織",
  },
  {
    name: "RushApp",
    summary:
      "All-in-one fitness SaaS for trainers and nutritionists: workouts, diets, assessments and client dashboards on web and mobile. Multi-tenant, with role-based access and subscription billing over idempotent payment webhooks.",
    shots: "rushapp",
    kind: "SaaS",
    line: "Workouts, diets and assessments for trainers and nutritionists, on web and mobile.",
    tags: ["SaaS", "Fitness", "Web + Mobile"],
    image: "rushapp-lp",
    kanji: "走",
    href: "https://app.teamrush.com.br/",
  },
  {
    name: "wclaude",
    summary:
      "A CLI that rates each prompt in about three seconds, then opens Claude Code with the right model, effort and account pinned in the status line. The account with the most room left in its usage windows runs it.",
    shots: "wclaude",
    kind: "Tool",
    line: "Picks the model, effort and account for every Claude Code prompt.",
    tags: ["CLI", "Claude Code"],
    image: "wclaude",
    kanji: "択",
  },
  {
    name: "LaudoParts",
    summary:
      "B2B SaaS that certifies used auto parts. Evaluators are trained and tested online, and every part leaves with a numbered PDF report, a marketplace image and a public page with a QR code the buyer checks before paying.",
    shots: "laudoparts",
    kind: "SaaS",
    line: "Certifies used auto parts with quality reports, QR codes and shareable listings.",
    tags: ["B2B SaaS", "Automotive"],
    image: "laudoparts-platform",
    kanji: "証",
    href: "https://app.laudoparts.com/",
  },
  {
    name: "Arcada",
    summary:
      "Schedule, patient records, anamnesis, odontogram, exams, printed prescriptions and billing for dental clinics. Everything lives on the clinic's own computer; online it only checks its licence and, if the clinic wants, syncs with Google Calendar.",
    shots: "arcada",
    kind: "Desktop app",
    line: "Schedule, patient records and billing for dental clinics, on the clinic's own computer.",
    tags: ["Desktop", "Health", "Offline-first"],
    image: "arcada",
    kanji: "歯",
    href: "https://arcada.arcvs.tech",
  },
  {
    name: "ARCVS AI",
    summary:
      "The AI arm of ARCVS: agents, orchestration, model training and AI security. A bilingual site on a WebGPU hero written in WGSL, with a WebGL2 fallback, a scroll-lit manifesto, an agent picker and an ROI calculator.",
    shots: "arcvs-ai",
    kind: "WebGPU",
    line: "An AI studio's site on a hand-written WGSL scene, in two languages.",
    tags: ["WebGPU", "WGSL", "Next.js"],
    image: "arcvs-ai",
    kanji: "智",
    href: "https://ai.arcvs.tech/en",
  },
  {
    name: "Ramana",
    summary:
      "Brand site and shop for a Brazilian activewear label: a scroll-driven film-index hero, WebGPU satin on the product pages, hosted checkout and live delivery quotes by postcode, on Postgres and Drizzle.",
    shots: "ramana",
    kind: "E-commerce",
    line: "An activewear shop with WebGPU satin, checkout and live delivery quotes.",
    tags: ["WebGPU", "Drizzle", "Payments"],
    image: "ramana",
    kanji: "衣",
  },
  {
    name: "Clube Delas",
    summary:
      "The platform of a women's club in São João Nepomuceno, Brazil. Members reserve and pay for a seat at a meeting and keep their certificates in one place; organizers publish meetings, take attendance and send the certificates. One Next.js app on Postgres.",
    shots: "clube-delas",
    kind: "Platform",
    line: "A women's club online: paid seats, attendance and certificates in one place.",
    tags: ["Next.js", "Drizzle", "Payments"],
    image: "clube-delas",
    kanji: "輪",
    href: "https://clube-delas.vercel.app",
  },
  {
    name: "Easyimplant",
    summary:
      "Clinical software that helps dentists and prosthetists assemble implant orders. A guided flow over a declarative, pure rule engine suggests only compatible components, and the case leaves as a PDF.",
    shots: "easyimplant",
    kind: "Clinical software",
    line: "A rule engine that assembles dental implant orders, part by compatible part.",
    tags: ["Rule engine", "Zod", "Postgres"],
    image: "easyimplant",
    kanji: "植",
  },
  {
    name: "Dextino",
    summary:
      "A full travel booking platform: hotels, flights and car rentals with installments, PIX, crypto payments, cashback and 24/7 AI support.",
    shots: "dextino",
    kind: "Platform",
    line: "Travel booking: hotels, flights and car rentals, paid by card, PIX or crypto.",
    tags: ["Travel", "Booking", "Payments"],
    image: "dextino",
    kanji: "旅",
    href: "https://dextino.com.br/",
  },
  {
    name: "linkedin-skills",
    summary:
      "Claude Code skills that help write LinkedIn content in your own voice: profile copy, a monthly post calendar, comments and connection notes, plus a ranking of job openings. Nothing reaches LinkedIn without you reading it and saying yes.",
    kind: "Open source",
    line: "Claude Code skills that write LinkedIn content in your own voice.",
    tags: ["Claude Code", "Python"],
    kanji: "技",
    href: "https://github.com/w1ldcrow/linkedin-skills",
  },
  {
    name: "Vougan",
    summary:
      "An immersive dev-studio landing page with a WebGL 3D hero, bilingual content, lead capture and full conversion tracking.",
    shots: "vougan",
    kind: "Landing page",
    line: "A dev-studio site with a WebGL 3D hero, in two languages.",
    tags: ["3D / WebGL", "Bilingual"],
    image: "vougan",
    kanji: "立",
    href: "https://www.vougan.tech/",
  },
  {
    name: "Roxy Estudio",
    summary:
      "Minimalist e-commerce for premium body-piercing jewelry: a filtered catalog, product pages and a WhatsApp-driven checkout.",
    shots: "roxy",
    kind: "E-commerce",
    line: "A minimalist shop for premium body-piercing jewelry, sold through WhatsApp.",
    tags: ["E-commerce", "Retail"],
    image: "roxy",
    kanji: "宝",
    href: "https://www.roxyestudio.com.br/",
  },
  {
    name: "Rush Now",
    summary:
      "A sales page for Team Rush's online training and diet coaching: scroll-driven GSAP scenes, structured data for every offer, and a funnel that switches between WhatsApp and direct checkout per deploy, with every click measured.",
    shots: "rush-now",
    kind: "Sales page",
    line: "Online coaching, sold by scroll: WhatsApp or direct checkout, every click measured.",
    tags: ["GSAP", "Conversion", "Fitness"],
    image: "rush-now",
    kanji: "今",
    href: "https://now.teamrush.com.br",
  },
  {
    name: "LaudoParts",
    summary:
      "A B2B landing page that sells certified quality reports to auto dismantlers, with tiered pricing and trust-first positioning.",
    shots: "laudoparts-site",
    kind: "Landing page",
    line: "Sells certified quality reports to auto dismantlers, trust first.",
    tags: ["B2B", "Trust-first"],
    image: "laudoparts-lp",
    kanji: "信",
    href: "https://laudoparts.com/",
  },
  {
    name: "Rush Consultoria",
    summary:
      "A sales page for online fitness coaching: tiered plans, installments and a WhatsApp-driven signup flow.",
    shots: "rush-consultoria",
    kind: "Sales page",
    line: "Online fitness coaching, with tiered plans and a WhatsApp signup.",
    tags: ["Sales page", "Fitness"],
    image: "rush-consultoria-v2",
    kanji: "鍛",
    href: "https://consultoria.teamrush.com.br/",
  },
];
