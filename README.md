# felipeafonso.com

My portfolio, drawn as an orienteering map. Scrolling runs the course, and each
project is a numbered control on it. Built with Astro and TypeScript, with the
terrain generated and drawn on a canvas in `src/scripts/course.ts`.

```sh
bun install
bun run dev         # http://localhost:4321
bun run build       # type check, then build to dist/
bun run resume:pdf  # rebuild public/resume.pdf from /resume
bun run format
```

The words and project data live in `content/`. The homepage and the résumé read
from the same files, so rebuild the PDF after changing them.
