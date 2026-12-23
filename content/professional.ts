export type Experience = {
  title: string;
  company?: string;
  location: string;
  startDate: string;
  endDate: string | "isCurrent";
  description?: string[];
  workedWith?: string[];
};

export const professional: Record<string, Experience> = {
  venture_lab_niterra: {
    title: "Software Engineer",
    company: "Venture Lab Niterra Group",
    location: "United States",
    startDate: "05/2025",
    endDate: "isCurrent",
    description: [
      "Built Niterra Ventures, the internal platform for the fund’s portfolio companies, quarterly financials, editable cap tables, exit models, deal funnel, expenses, contracts, P&L and balance-sheet reporting.",
      "Replaced eight spreadsheets and an Affinity CRM workflow with one system now used by 40+ people, at least ten of them for 2+ hours a day.",
      "Cut the quarterly portfolio deck from about 120 hours to one afternoon, about 4 hours, exporting to PowerPoint so the principal can adjust any slide.",
      "Connected Affinity, PitchBook and the fund’s website by API and webhook, and built mapped Excel imports that save about 1 hour per company per quarter without re-keying.",
    ],
    workedWith: [
      "SvelteKit",
      "Svelte 5",
      "Bun",
      "TypeScript",
      "Tailwind 4",
      "shadcn-svelte",
      "Drizzle / Turso",
      "Lucia",
      "LayerChart",
      "TipTap",
      "pdfkit",
      "Vercel",
    ],
  },
  basement_lab: {
    title: "Software Engineer",
    company: "The Basement LAB",
    location: "Spain",
    startDate: "06/2025",
    endDate: "10/2025",
    description: [
      "Led the rewrite of a legacy web app to improve performance across authentication, data fetching and rendering.",
      "Built an open-source component library used across the company’s web apps.",
    ],
    workedWith: [
      "Next.js",
      "TypeScript",
      "Component Libraries",
      "Web Performance",
    ],
  },
  homeoptions: {
    title: "Software Engineer",
    company: "HomeOptions",
    location: "Oakland, CA",
    startDate: "05/2022",
    endDate: "06/2025",
    description: [
      "Wired a SvelteKit CRM into Twilio’s call center, used 6+ hours a day by about 15 agents, and added an AI-assisted handoff to cut contract reading before calls.",
      "Rebuilt the public portal from a React SPA to server-rendered Next.js for performance and SEO, and built campaign landing pages and funnels that handled 50k+ leads.",
      "Built a compliance and debt-settlement platform in Go, HTMX and Tailwind with the finance and product teams.",
      "Shipped internal tools for campaign management and contract tracking, plus a cookie-banner SaaS used internally and by external clients.",
    ],
    workedWith: [
      "Next.js",
      "Tailwind",
      "Go",
      "HTMX",
      "SvelteKit",
      "PostgreSQL",
      "AWS",
      "Docker",
      "Vercel",
    ],
  },
  santoslab: {
    title: "Front-end Developer, then Tech Lead",
    company: "Santos Lab",
    location: "Rio de Janeiro, Brazil",
    startDate: "03/2017",
    endDate: "05/2022",
    description: [
      "Joined as a developer and left five years later leading a team of five on Flora, a precision agriculture platform used by about 20 agronomists across 100+ farms and thousands of hectares.",
      "Built the React and TypeScript web platform combining drone, satellite and field data on Leaflet and Turf.js maps, with split-view comparison and measurement tools.",
      "Shipped a React Native field app that works offline and syncs later to the main platform for maps and reports.",
    ],
    workedWith: [
      "React.js",
      "React Native",
      "Leaflet",
      "Turf.js",
      "AWS",
      "Docker",
    ],
  },
  seedz: {
    title: "Mobile Developer",
    company: "Independent",
    location: "São Carlos, São Paulo, Brazil",
    startDate: "02/2017",
    endDate: "06/2017",
    description: [
      "Built a native Android micro-investing app for a startup contest sponsored by Itaú, one of Brazil’s largest banks.",
    ],
    workedWith: ["Java", "Android SDK"],
  },
};
