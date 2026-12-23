# AGENTS.md

## Project overview

Personal portfolio site built with **Astro 7** and **TypeScript** (strictest
mode). Static site (SSG), deployed by Vercel from `main` to
`https://www.felipeafonso.com`. There is no CSS or UI framework: styles are
plain CSS and the only client-side code is `src/scripts/course.ts`.

The homepage is an orienteering map. Each project is a numbered control on a
course, and scrolling moves the camera along it.

## Commands

The project uses **bun** (`bun.lockb` is the only lockfile).

```bash
bun run dev         # development server, port 4321
bun run build       # astro check + astro build
bun run preview     # serve the production build
bun run format      # Prettier
bun run resume:pdf  # build, then write public/resume.pdf from /resume
```

There are no lint or test commands. `astro check`, which runs as part of the
build, is the only code check.

## Project structure

```
content/             # All page copy and data, as typed TS
  images/            # Project screenshots, optimised by astro:assets
  profile.ts         # Name, headline, intro, closing copy, links
  projects.ts        # Projects, in course order
  professional.ts    # Jobs, shown on the résumé
  academic.ts        # Education, shown on the résumé
scripts/
  generate-resume-pdf.ts
src/
  components/Posthog.astro
  layouts/           # Layout.astro (head, meta tags), BlogLayout.astro
  pages/
    index.astro      # The course
    resume/          # Printable résumé, source of public/resume.pdf
    blog/            # Markdown posts (kebab-case filenames)
  scripts/course.ts  # Terrain, course drawing, camera and section jumps
  styles/global.css  # Reset, colour tokens, links, selection, focus
public/              # Icons, og.jpg, resume.pdf, blog images
```

## Content

- The homepage and the résumé read the same files. After changing `content/`,
  run `bun run resume:pdf` and commit the new `public/resume.pdf`.
- `projects.ts` order is the course order. `COURSE` in `course.ts` holds one map
  position per stop: start, each project, finish. Adding or removing a project
  means adding or removing a position.
- A fact's `value` must fit on one line, about 13 characters. Its `label` is
  three to nine words, starts lower-case and has no full stop.
- Only link work Felipe can show publicly. Flora and HomeOptions have no links
  on purpose.
- Do not invent metrics. Copy uses no em or en dashes.
- Dates in `professional.ts` and `academic.ts` are `MM/YYYY`, or `"isCurrent"`.
- `public/og.jpg` is a 1200x630 screenshot of the top of the homepage without
  the course list. Retake it when the headline changes.

## Code style

- Prettier is the formatter (`.prettierrc.mjs`). Run it before committing.
- TypeScript extends `astro/tsconfigs/strictest`. Use `type` for data shapes,
  `interface Props` in component frontmatter and `import type` for types.
  Avoid `any`.
- Variables and functions are snake_case, types and components PascalCase,
  component props camelCase.
- Imports use double quotes and relative paths. Order: fonts and CSS,
  components, content, scripts, then packages.
- Use the colour tokens in `global.css`. Page styles go in the page's own
  scoped `<style>`. The typeface is Familjen Grotesk.
- Respect `prefers-reduced-motion` in anything that moves.

## Blog posts

Markdown files in `src/pages/blog/` with frontmatter:

```yaml
layout: ../../layouts/BlogLayout.astro
title: Post Title
date: Month Day, Year # human-readable, not ISO
description: Used for the meta tags
image: /path-to-image.webp # public path for the link preview
```

Use `##` headings as section dividers. There is no generated listing, so link a
new post from the page it relates to.

## Analytics

PostHog is embedded by `Posthog.astro`, included in `Layout.astro`. Do not
modify the initialization script or API key without explicit instruction.
