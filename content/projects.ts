import type { ImageMetadata } from "astro";
import type { Link } from "./profile";
import niterra_presentation from "./images/niterra/niterra-presentation.png";
import niterra_captable from "./images/niterra/niterra-captable.png";
import crisalida_draft from "./images/crisalida/crisalida-draft.png";
import crisalida_workbench from "./images/crisalida/crisalida-workbench.png";
import writequit_palette from "./images/pitch/writequit-palette.webp";
import writequit_invoice from "./images/pitch/writequit-invoice.webp";
import turnaround_stage from "./images/turnaround/turnaround-stage.jpg";
import turnaround_editor from "./images/turnaround/turnaround-editor.jpg";
import flora_mapa from "./images/Flora-Mapa.png";
import flora_dashboard from "./images/Flora-Dashboard.png";
import homeoptions_portal from "./images/HomeOptions.png";
import spooder_ingame from "./images/StupidSpiderGameIG.png";
import sudokouija_board from "./images/SudokouijaBoard.png";

export type Shot = { src: ImageMetadata; alt: string };

export type Fact = { value: string; label: string; href?: string };

export type Project = {
  key: string;
  name: string;
  role: string;
  years: string;
  headline: string;
  body: string;
  facts: Fact[];
  stack: string[];
  shots: Shot[];
  note?: string;
  links?: Link[];
};

/* In course order. The homepage walks through these and the résumé lists them,
   so the two always match. */
export const projects: Project[] = [
  {
    key: "niterra",
    name: "Niterra Ventures",
    role: "Internal platform, built solo at Venture Lab",
    years: "2025 to now",
    headline: "I moved a venture fund out of eight spreadsheets",
    body: "The fund ran on spreadsheets and a CRM workflow. Now the portfolio, quarterly financials, cap tables, exit models and deal funnel share one system, wired by API and webhook to the tools they already use. The quarterly deck builds from the same numbers and exports to PowerPoint, so the principal can adjust every slide until it looks exactly how he wants.",
    facts: [
      {
        value: "120h → 4h",
        label: "for the quarterly deck, now one afternoon",
      },
      { value: "40+ people", label: "use it, at least ten for 2+ hours a day" },
      {
        value: "One hub",
        label: "for Affinity, PitchBook and the fund’s website",
      },
    ],
    stack: ["SvelteKit", "Bun", "Drizzle", "Turso", "LayerChart", "TipTap"],
    shots: [
      {
        src: niterra_presentation,
        alt: "Deck builder in Niterra Ventures, with buttons to sync every slide and export to PowerPoint",
      },
      {
        src: niterra_captable,
        alt: "Cap table in Niterra Ventures, with funding rounds and ownership bars",
      },
    ],
    note: "Screens from a public demo seeded with fictional data.",
  },
  {
    key: "homeoptions",
    name: "HomeOptions",
    role: "Full-stack engineer, remote for Oakland, CA",
    years: "2022 to 2025",
    headline: "The CRM a call floor lived in",
    body: "I wired a CRM into Twilio’s call center and added an AI-assisted handoff, so agents had less contract to read before a call. I also built a separate Go and HTMX platform for compliance and debt settlement, and moved the public portal from a React SPA to server-rendered Next.js.",
    facts: [
      { value: "6+ hours", label: "a day in the CRM, for about 15 agents" },
      { value: "50k+ leads", label: "handled by the funnels" },
    ],
    stack: ["SvelteKit", "Twilio", "Go", "HTMX", "Next.js"],
    shots: [{ src: homeoptions_portal, alt: "HomeOptions public portal" }],
  },
  {
    key: "flora",
    name: "Flora",
    role: "Precision agriculture at Santos Lab",
    years: "2017 to 2022",
    headline: "Farm maps that work where the signal doesn’t",
    body: "The pest-monitoring app keeps working on a phone with no connection, then syncs when it finds one. On the web, drone, satellite and field data share one map. I stayed five years, long enough to maintain my own early decisions.",
    facts: [
      {
        value: "100+ farms",
        label: "thousands of hectares, about 20 agronomists",
      },
      { value: "Split view", label: "compares two dates or layers of a field" },
      {
        value: "Team of 5",
        label: "I joined as a developer and left leading it",
      },
    ],
    stack: ["React", "TypeScript", "Leaflet", "Turf.js", "React Native"],
    shots: [
      {
        src: flora_mapa,
        alt: "Flora map split down the middle, satellite photo on one side and vegetation index on the other",
      },
      {
        src: flora_dashboard,
        alt: "Flora dashboard with pasture quality and soil carbon charts",
      },
    ],
  },
  {
    key: "crisalida",
    name: "Crisálida",
    role: "AI-first product, built solo, invite-only beta",
    years: "Building now",
    headline: "Built for my wife, who had reports to write",
    body: "My wife is an occupational therapist, and each report took her hours. Crisálida drafts it from the patient’s record, in her voice and on her own templates. Then she reviews it and signs. It’s also built for psychologists, speech therapists, physiotherapists and nutritionists, and nothing it writes is official until the professional signs.",
    facts: [
      { value: "5 minutes", label: "for a report that took her 2 to 3 hours" },
      { value: "6+ months", label: "of real use by my wife, its first user" },
      {
        value: "Up to 10",
        label: "patients’ reports drafted from one instruction",
      },
    ],
    stack: ["SvelteKit", "Vercel AI SDK", "OpenRouter", "TipTap", "Turso"],
    shots: [
      {
        src: crisalida_draft,
        alt: "Draft report in Crisálida with a solid orange Sign button, and the AI model and source listed below",
      },
      {
        src: crisalida_workbench,
        alt: "Signed report in Crisálida next to the assistant, with the sources it used listed below",
      },
    ],
    note: "Product is in Portuguese. Patients shown are fictional.",
    links: [{ label: "crisalida.app", href: "https://crisalida.app" }],
  },
  {
    key: "writequit",
    name: "writequit",
    role: "Developer tool, designed and built solo",
    years: "Live",
    headline: "I built it to kill the invoice chore",
    body: "Every invoice and work report used to waste a lot of my time, so I built a task manager that also runs the clock. The hours I track become the report and the PDF invoice. I’ve used it since the first version, and my hands never leave the keyboard. Vim keys move around and :commands do the rest.",
    facts: [
      { value: "15+ invoices", label: "of my own handled since I built it" },
      {
        value: "Ask Claude",
        label: "or any MCP agent to log hours and invoice",
      },
      {
        value: "Open source",
        label: "under MIT, so go read the code on GitHub",
        href: "https://github.com/FelipeAfonso/writequit",
      },
    ],
    stack: ["SvelteKit", "Convex", "WorkOS", "jsPDF", "Vercel"],
    shots: [
      {
        src: writequit_palette,
        alt: "writequit reading tags and a due date from one line of text, above its command palette",
      },
      {
        src: writequit_invoice,
        alt: "Invoices in writequit, each with a PDF download, above a status bar with the timer running",
      },
    ],
    links: [
      { label: "writequit.dev", href: "https://writequit.dev" },
      {
        label: "Source on GitHub",
        href: "https://github.com/FelipeAfonso/writequit",
      },
    ],
  },
  {
    key: "turnaround",
    name: "Turnaround",
    role: "Music product, designed and built solo",
    years: "Live",
    headline: "Charts for players who already know the song",
    body: "On stage you don’t need full sheet music. You need the next section, the chords and your entrance. I built Turnaround so a chart holds just that, with cues like “Enter with the kick on bar 3”. Stage view shows it in large type that scrolls on its own or follows a pedal.",
    facts: [
      {
        value: "From a photo",
        label: "of sheet music to a chart you can edit",
      },
      { value: "No signal", label: "needed on stage once a song is opened" },
      { value: "One link", label: "and the whole band edits the same setlist" },
    ],
    stack: ["SvelteKit", "Convex", "OpenRouter", "VexFlow", "Vercel"],
    shots: [
      {
        src: turnaround_stage,
        alt: "Turnaround’s stage view: the song Night Ferry in large type on a dark screen, with bars of chords and a cue for each section",
      },
      {
        src: turnaround_editor,
        alt: "The same song in Turnaround’s editor, with a colored map of its sections above the chords",
      },
    ],
    links: [{ label: "turnaround.band", href: "https://turnaround.band" }],
  },
  {
    key: "games",
    name: "Games, for fun",
    role: "Sprites, music and code by me",
    years: "After hours",
    headline: "A hungry spider and a sudoku that cheats",
    body: "Stupid Spooder Game is a small arcade game. Its official instructions include “If you try to eat with your butt you will die.” Sudokouija is a horror sudoku made for Scream Jam 2025, with no generative AI in it. There’s a timer, and sometimes something laughs.",
    facts: [
      { value: "It blinks", label: "and two numbers may have swapped places" },
      { value: "First game", label: "I ever finished: the spider, in 2024" },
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
      {
        label: "Why I make stupid stuff",
        href: "/blog/just-create-stupid-stuff",
      },
    ],
  },
];
