import type { ImageMetadata } from "astro";
import niterra_dashboard from "./images/niterra/niterra-dashboard.png";
import niterra_captable from "./images/niterra/niterra-captable.png";
import niterra_presentation from "./images/niterra/niterra-presentation.png";
import crisalida_workbench from "./images/crisalida/crisalida-workbench.png";
import crisalida_assistant from "./images/crisalida/crisalida-assistant.png";
import crisalida_signed from "./images/crisalida/crisalida-signed.png";
import writequit_board from "./images/pitch/writequit-board.webp";
import writequit_time from "./images/pitch/writequit-time.webp";
import writequit_invoice from "./images/pitch/writequit-invoice.webp";
import pondera_pontue from "./images/pitch/pondera-pontue.png";
import pondera_compare from "./images/pitch/pondera-compare.png";
import pondera_cole from "./images/pitch/pondera-cole.png";
import flora_mapa from "./images/Flora-Mapa.png";
import flora_dashboard from "./images/Flora-Dashboard.png";
import homeoptions_portal from "./images/HomeOptions.png";
import liftup_portal from "./images/LiftUpPortal.png";
import spooder_ingame from "./images/StupidSpiderGameIG.png";
import sudokouija_board from "./images/SudokouijaBoard.png";

/* Copy shared by the alternative looks under /looks. Each page art-directs the
   same facts its own way, so a claim only ever needs correcting here. */

export type LookKey =
  | "niterra"
  | "crisalida"
  | "writequit"
  | "pondera"
  | "flora"
  | "homeoptions"
  | "liftup"
  | "games";

export type LookShot = { src: ImageMetadata; alt: string };

export type LookLink = { label: string; href: string };

export type LookFact = { value: string; label: string };

export type LookProject = {
  key: LookKey;
  name: string;
  role: string;
  years: string;
  headline: string;
  body: string;
  facts: LookFact[];
  stack: string[];
  shots: LookShot[];
  note?: string;
  links?: LookLink[];
};

export const look_person = {
  name: "Felipe Afonso",
  headline: ["Hand me a problem.", "I’ll hand back a working product."],
  intro:
    "I work like an embedded product team of one. I take a problem from rough idea to a running product: design, build, deploy, with minimal hand-offs in between.",
  method:
    "I own the whole thing, including auth, billing and the deploy pipeline. I’m comfortable across stacks, I use AI to ship faster, and I’ve led a team of five.",
  place: "Brazil, working remotely",
  years: "9 years shipping",
  degree: "M.Sc. Computer Science, UFSCar",
  facts: [
    { value: "9 years", label: "shipping software" },
    { value: "M.Sc.", label: "Computer Science, UFSCar" },
    { value: "Team of 5", label: "led, at Santos Lab" },
  ] satisfies LookFact[],
  close: "Have a problem that needs an owner, not a committee?",
  close_note: "Send me the messy version. I’ll come back with where I’d start.",
  email: "mailto:fmunhozafonso@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/FelipeAfonso" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/felipe-afonso",
    },
    { label: "Résumé", href: "/resume.pdf" },
  ] satisfies LookLink[],
};

export const look_projects: Record<LookKey, LookProject> = {
  niterra: {
    key: "niterra",
    name: "Niterra Ventures",
    role: "Internal platform, built solo at Venture Lab",
    years: "2025 to now",
    headline: "A venture fund’s week, out of eight spreadsheets",
    body: "One system for the whole investment lifecycle: portfolio companies, quarterly financials, cap tables, exit models, the deal funnel and board decks. The tool exports a quarterly deck in seconds and the principal finishes it by hand in about a day. It used to take 120 hours.",
    facts: [
      { value: "120h → 1 day", label: "to finish a quarterly deck" },
      { value: "40+", label: "people using it, ten of them 2+ hours a day" },
      { value: "8 → 1", label: "spreadsheets folded into one system" },
    ],
    stack: ["SvelteKit", "Bun", "Drizzle", "Turso", "LayerChart", "TipTap"],
    shots: [
      { src: niterra_dashboard, alt: "Niterra Ventures portfolio dashboard" },
      { src: niterra_captable, alt: "Cap table view in Niterra Ventures" },
      {
        src: niterra_presentation,
        alt: "Board presentation editor in Niterra Ventures",
      },
    ],
    note: "Screens from a public demo seeded with fictional data.",
  },
  crisalida: {
    key: "crisalida",
    name: "Crisálida",
    role: "AI-first product, built solo, pre-launch",
    years: "Building now",
    headline: "The assistant drafts. The professional signs.",
    body: "A workspace for Brazil’s independent health professionals: agenda, patients and clinical documents in one place. AI drafts from the patient’s record and cites its sources. Nothing is official until someone signs it, and a signed document can’t be changed.",
    facts: [
      { value: "12", label: "tools the assistant can use" },
      { value: "56", label: "end-to-end tests in 15 suites" },
      { value: "6 months", label: "and 130 commits, so far" },
    ],
    stack: ["SvelteKit", "Vercel AI SDK", "OpenRouter", "TipTap", "Turso"],
    shots: [
      { src: crisalida_workbench, alt: "Crisálida document workbench" },
      { src: crisalida_assistant, alt: "Crisálida assistant citing sources" },
      { src: crisalida_signed, alt: "A signed document in Crisálida" },
    ],
    note: "Product is in Portuguese. Patients shown are fictional.",
    links: [{ label: "crisalida.app", href: "https://crisalida.app" }],
  },
  writequit: {
    key: "writequit",
    name: "writequit",
    role: "Developer tool, designed and built solo",
    years: "Live",
    headline: "Tasks, time and invoices without leaving the keyboard",
    body: "For freelance developers who would rather be in their editor. Write tasks in markdown, track the hours, send the invoice, and give each client a live board. Everything answers to vim keys. I run my own client work through it.",
    facts: [
      { value: "write", label: "tasks in plain markdown" },
      { value: "quit", label: "the timer when you stop" },
      { value: "ship", label: "the invoice as a PDF" },
    ],
    stack: ["SvelteKit", "Convex", "WorkOS", "jsPDF", "Vercel"],
    shots: [
      { src: writequit_board, alt: "writequit task board" },
      { src: writequit_time, alt: "writequit time tracking" },
      { src: writequit_invoice, alt: "writequit invoice" },
    ],
    links: [{ label: "writequit.dev", href: "https://writequit.dev" }],
  },
  pondera: {
    key: "pondera",
    name: "pondera",
    role: "Consumer product, designed and built solo",
    years: "Live",
    headline: "Paste a listing. Find out if it’s the one.",
    body: "House hunting ends in thirty open tabs. pondera reads a listing from its URL, pulls out the facts, scores it against what you said matters, and puts the finalists side by side so two people can agree.",
    facts: [
      { value: "Paste", label: "any listing URL" },
      { value: "Score", label: "it on what matters to you" },
      { value: "Decide", label: "with the finalists side by side" },
    ],
    stack: ["Next.js", "React", "Convex", "OpenRouter"],
    shots: [
      { src: pondera_pontue, alt: "Scoring a home in pondera" },
      { src: pondera_compare, alt: "Comparing homes in pondera" },
      { src: pondera_cole, alt: "Pasting a listing into pondera" },
    ],
    links: [{ label: "pondera.casa", href: "https://pondera.casa" }],
  },
  flora: {
    key: "flora",
    name: "Flora",
    role: "Santos Lab, developer to tech lead of five",
    years: "2017 to 2022",
    headline: "Farm maps that work where the signal doesn’t",
    body: "A precision-agriculture platform: drone and satellite layers, field geometry and crop monitoring on the web, with a field app that keeps working offline and syncs when it finds a connection. I joined as a developer and left leading the team.",
    facts: [
      { value: "5", label: "people on the team I led" },
      { value: "5 years", label: "on one product" },
      { value: "Offline", label: "first, for people standing in a field" },
    ],
    stack: ["React", "TypeScript", "Leaflet", "Turf.js", "React Native"],
    shots: [
      { src: flora_mapa, alt: "Flora field map over satellite imagery" },
      { src: flora_dashboard, alt: "Flora crop dashboard" },
    ],
  },
  homeoptions: {
    key: "homeoptions",
    name: "HomeOptions",
    role: "Full-stack engineer, remote for Oakland, CA",
    years: "2022 to 2025",
    headline: "The CRM a call floor lives in",
    body: "A CRM wired into the phones, with AI-assisted call handoff, plus a separate Go platform for compliance and debt settlement. I also rebuilt the public portal with server rendering so its funnels could carry real traffic.",
    facts: [
      { value: "50k+", label: "leads through the funnels" },
      { value: "~15", label: "agents in it six hours a day" },
      { value: "3", label: "systems, from phones to public site" },
    ],
    stack: ["SvelteKit", "Twilio", "Go", "HTMX", "Next.js"],
    shots: [{ src: homeoptions_portal, alt: "HomeOptions public portal" }],
  },
  liftup: {
    key: "liftup",
    name: "Liftup",
    role: "Public portals and MVP",
    years: "Seed stage",
    headline: "Something real to put in front of investors",
    body: "An MVP built to pitch for seed funding, then every public portal the company had: request forms, landing pages and ad-campaign entry points.",
    facts: [{ value: "MVP", label: "built to pitch for seed funding" }],
    stack: [],
    shots: [{ src: liftup_portal, alt: "Liftup portal" }],
  },
  games: {
    key: "games",
    name: "Games, for fun",
    role: "Sprites, music and code by me",
    years: "After hours",
    headline: "A spider with a job and a sudoku that talks back",
    body: "Stupid Spooder Game is a small arcade game in Rust and Bevy. Sudokouija is a horror sudoku made in LÖVE for Scream Jam 2025, with no generative AI in it.",
    facts: [
      { value: "Rust", label: "and Bevy, for the spider" },
      { value: "LÖVE", label: "for the haunted sudoku" },
    ],
    stack: ["Rust", "Bevy", "LÖVE", "Lua"],
    shots: [
      { src: sudokouija_board, alt: "Sudokouija game board" },
      { src: spooder_ingame, alt: "Stupid Spooder Game in play" },
    ],
    links: [
      {
        label: "Play Spooder",
        href: "https://king-cod.itch.io/stupid-spooder-game",
      },
      {
        label: "Play Sudokouija",
        href: "https://king-cod.itch.io/sudokouija",
      },
    ],
  },
};

export type Look = {
  slug: string;
  name: string;
  source: string;
  idea: string;
};

export const looks: Look[] = [
  {
    slug: "course",
    name: "Course",
    source: "From Flora and the mapping work",
    idea: "An orienteering map. Projects are controls on the course and scrolling runs it.",
  },
  {
    slug: "town",
    name: "Town",
    source: "From the pixel-art games",
    idea: "A pixel town you can turn. Every building is a project you can walk up to.",
  },
  {
    slug: "seance",
    name: "Séance",
    source: "From Sudokouija",
    idea: "A haunted sudoku. Hand it over and it solves itself into the work.",
  },
  {
    slug: "lead-sheet",
    name: "Lead sheet",
    source: "From playing music",
    idea: "A career as sheet music. It scrolls sideways, and you can turn the sound on.",
  },
  {
    slug: "concreto",
    name: "Concreto",
    source: "From São Paulo’s pavements and concrete poetry",
    idea: "Flat colour, with the words doing the drawing. No illustrations, no effects.",
  },
];
