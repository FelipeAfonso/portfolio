/* Séance: a real sudoku. Scrolling to a reading makes the planchette finish that
   box, and handing the board over solves whatever is left by plain deduction. */

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const box_of = (cell: number) =>
  Math.floor(cell / 27) * 3 + Math.floor((cell % 9) / 3);

const PEERS = Array.from({ length: 81 }, (_, a) =>
  Array.from({ length: 81 }, (_, b) => b).filter(
    (b) =>
      a !== b &&
      (Math.floor(a / 9) === Math.floor(b / 9) ||
        a % 9 === b % 9 ||
        box_of(a) === box_of(b)),
  ),
);

const UNITS = Array.from({ length: 9 }, (_, k) => k).flatMap((k) => {
  const all = Array.from({ length: 81 }, (_, i) => i);
  return [
    all.filter((i) => Math.floor(i / 9) === k),
    all.filter((i) => i % 9 === k),
    all.filter((i) => box_of(i) === k),
  ];
});

/* The next square that can only be one thing, the way a person would find it. */
function deduce(grid: number[]): { cell: number; digit: number } | null {
  const options = (cell: number) => {
    const taken = new Set(PEERS[cell]?.map((peer) => grid[peer]));
    return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((digit) => !taken.has(digit));
  };
  for (const unit of UNITS)
    for (let digit = 1; digit <= 9; digit++) {
      if (unit.some((cell) => grid[cell] === digit)) continue;
      const places = unit.filter(
        (cell) => !grid[cell] && options(cell).includes(digit),
      );
      const [cell] = places;
      if (places.length === 1 && cell !== undefined) return { cell, digit };
    }
  for (let cell = 0; cell < 81; cell++) {
    if (grid[cell]) continue;
    const [digit, ...rest] = options(cell);
    if (digit && !rest.length) return { cell, digit };
  }
  return null;
}

export function start_seance() {
  const board = document.querySelector<HTMLElement>("#board");
  const planchette = document.querySelector<HTMLElement>("#planchette");
  const status = document.querySelector<HTMLElement>("#status");
  const hand_over = document.querySelector<HTMLButtonElement>("#hand-over");
  if (!board || !planchette || !status || !hand_over) return;

  const cells = [...board.querySelectorAll<HTMLButtonElement>("[data-cell]")];
  const boxes = [...board.querySelectorAll<HTMLElement>("[data-box]")];
  const readings = [
    ...document.querySelectorAll<HTMLElement>("[data-reading]"),
  ];
  const numerals = [...document.querySelectorAll<HTMLElement>("[data-digit]")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const cell_at = (index: number) =>
    cells.find((cell) => Number(cell.dataset["cell"]) === index);
  const answer = [...(board.dataset["answer"] ?? "")].map(Number);
  const grid = [...(board.dataset["puzzle"] ?? "")].map(Number);
  let by_hand = 0;
  let selected = -1;

  const park = () => {
    planchette.dataset["parked"] = "";
    planchette.style.setProperty("--x", "9.3");
    planchette.style.setProperty("--y", "9.2");
    planchette.style.setProperty("--tilt", "-24deg");
  };
  const point_at = (cell: number) => {
    delete planchette.dataset["parked"];
    planchette.style.setProperty("--x", String((cell % 9) + 0.5));
    planchette.style.setProperty("--y", String(Math.floor(cell / 9) + 0.5));
    planchette.style.setProperty("--tilt", `${((cell * 37) % 34) - 17}deg`);
  };

  const label = (cell: number) => {
    const digit = grid[cell];
    cell_at(cell)?.setAttribute(
      "aria-label",
      `Row ${Math.floor(cell / 9) + 1}, column ${(cell % 9) + 1}, ${digit || "empty"}`,
    );
  };

  const write = (cell: number, digit: number) => {
    grid[cell] = digit;
    const element = cell_at(cell);
    const face = element?.querySelector("[data-face]");
    if (!element || !face) return;
    face.textContent = String(digit);
    element.dataset["state"] = "written";
    label(cell);
    if (cell === selected) document.body.removeAttribute("data-playing");
    const box = box_of(cell);
    const full = grid.every((value, i) => box_of(i) !== box || value > 0);
    if (full) reveal(box);
    if (grid.every((value) => value > 0)) finish();
  };

  const reveal = (box: number) => {
    const element = boxes[box];
    if (!element || element.dataset["open"] !== undefined) return;
    element.dataset["open"] = "";
  };

  const finish = () => {
    status.textContent = by_hand
      ? `Solved, and ${by_hand} of those squares were yours.`
      : "Solved. That’s how it goes when you hand me a problem.";
    hand_over.hidden = true;
  };

  /* One thing moves the planchette at a time; later asks wait their turn. */
  let queue = Promise.resolve();
  let waiting = 0;
  const enqueue = (job: () => Promise<void>) => {
    waiting++;
    queue = queue.then(job).then(async () => {
      waiting--;
      if (!still.matches) await wait(260);
      if (!waiting) park();
    });
  };

  const solve_box = (box: number) =>
    enqueue(async () => {
      const open = grid.flatMap((value, cell) =>
        !value && box_of(cell) === box ? [cell] : [],
      );
      for (const cell of open) {
        if (still.matches) {
          write(cell, answer[cell] ?? 0);
          continue;
        }
        point_at(cell);
        await wait(210);
        if (!grid[cell]) write(cell, answer[cell] ?? 0);
      }
    });

  const solve_all = () =>
    enqueue(async () => {
      let pace = 230;
      for (;;) {
        const move = deduce(grid);
        if (!move) break;
        if (!still.matches) {
          point_at(move.cell);
          await wait(pace);
          pace = Math.max(85, pace * 0.95);
        }
        if (!grid[move.cell]) write(move.cell, move.digit);
      }
    });

  const select = (cell: number, focus = true) => {
    cell_at(selected)?.removeAttribute("data-selected");
    selected = cell;
    const element = cell_at(cell);
    if (!element) return;
    for (const other of cells) other.tabIndex = -1;
    element.tabIndex = 0;
    element.dataset["selected"] = "";
    if (focus) element.focus({ preventScroll: true });
    document.body.toggleAttribute("data-playing", !grid[cell]);
  };

  const attempt = (digit: number) => {
    const element = cell_at(selected);
    if (element?.dataset["selected"] === undefined) {
      status.textContent = "Pick a square first.";
      return;
    }
    if (grid[selected]) return;
    if (answer[selected] === digit) {
      by_hand++;
      status.textContent = "Yes.";
      /* Has its own words for the last square. */
      write(selected, digit);
    } else {
      status.textContent = `No. Not ${digit}.`;
      element.animate(
        [
          { translate: "0" },
          { translate: "-5px" },
          { translate: "5px" },
          { translate: "0" },
        ],
        { duration: still.matches ? 0 : 220 },
      );
    }
  };

  board.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const cell = event.target.closest<HTMLElement>("[data-cell]");
    if (!cell) return;
    const index = Number(cell.dataset["cell"]);
    const box = boxes[box_of(index)];
    if (box?.dataset["open"] !== undefined) {
      document
        .querySelector(`[data-reading="${box_of(index)}"]`)
        ?.scrollIntoView({ behavior: still.matches ? "auto" : "smooth" });
      return;
    }
    select(index);
  });
  board.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const steps: Record<string, number> = {
      ArrowUp: -9,
      ArrowDown: 9,
      ArrowLeft: -1,
      ArrowRight: 1,
      k: -9,
      j: 9,
      h: -1,
      l: 1,
    };
    const step = steps[event.key];
    if (step) {
      const next = selected + step;
      const same_row = Math.floor(next / 9) === Math.floor(selected / 9);
      if (next >= 0 && next < 81 && (Math.abs(step) === 9 || same_row))
        select(next);
      event.preventDefault();
    } else if (/^[1-9]$/.test(event.key)) attempt(Number(event.key));
  });
  for (const numeral of numerals)
    numeral.addEventListener("click", () =>
      attempt(Number(numeral.dataset["digit"])),
    );
  hand_over.addEventListener("click", () => {
    hand_over.disabled = true;
    status.textContent = "Give me a moment.";
    void solve_all();
  });

  const watch = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const reading = entry.target as HTMLElement;
        const box = Number(reading.dataset["reading"]);
        boxes.forEach((element, i) =>
          element.toggleAttribute("data-reading-now", i === box),
        );
        void solve_box(box);
      }
    },
    /* On narrow screens the board covers the upper half, so read below it. */
    {
      rootMargin: matchMedia("(max-width: 899px)").matches
        ? "-56% 0px -24% 0px"
        : "-35% 0px -45% 0px",
    },
  );
  for (const reading of readings) watch.observe(reading);

  /* Candlelight follows the hand. */
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    document.body.style.setProperty("--light-x", `${event.clientX}px`);
    document.body.style.setProperty("--light-y", `${event.clientY}px`);
  });

  for (let cell = 0; cell < 81; cell++) label(cell);
  const first = grid.indexOf(0);
  const first_cell = cell_at(first);
  if (first_cell) first_cell.tabIndex = 0;
  selected = first;
  park();
}
