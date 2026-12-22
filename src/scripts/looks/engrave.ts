/* A small music engraver. Units are staff spaces: y 0 is the top line of the
   staff, y 4 the bottom one, and x grows with time and with the words. */

export type Note = {
  at: number;
  x: number;
  y: number;
  length: number;
  midi: number;
  syllable?: string;
  up: boolean;
  /* Where the stem ends; missing on whole notes. */
  stem?: number;
  flag: boolean;
  ledgers: number[];
  tie?: string;
  /* The far end of a tie: drawn, but not struck again. */
  held: boolean;
  drafted: boolean;
};

export type Rest = { x: number; length: number };

export type System = {
  width: number;
  notes: Note[];
  rests: Rest[];
  beams: { points: string; drafted: boolean }[];
  bars: { index: number; x: number; end: number }[];
  hyphens: number[];
  /* [eighths into the phrase, x], for moving a playhead through it. */
  knots: [number, number][];
  opening: boolean;
};

type Raw = {
  at: number;
  pitch: string;
  length: number;
  tied: boolean;
  held: boolean;
  syllable?: string;
};

type Options = {
  /* Stretch to fill this width, as an engraver justifies a line. */
  width?: number;
  /* Break into systems no wider than this. */
  system?: number;
  signature: boolean;
  drafted?: number;
};

export const LYRIC_SIZE = 2.35;
const BAR = 8;
const STEM = 3.4;
const LETTERS = "CDEFGAB";
const SEMITONES = [0, 2, 4, 6, 7, 9, 11];

const text_width = (text: string) =>
  [...text].reduce((sum, letter) => {
    if ("ilj.,’'-".includes(letter)) return sum + 0.31;
    if ("tfr?".includes(letter)) return sum + 0.4;
    if ("mwMW".includes(letter)) return sum + 0.82;
    return sum + (/[A-Z]/.test(letter) ? 0.72 : 0.52);
  }, 0) * LYRIC_SIZE;

const natural = (length: number) => 1.9 + Math.sqrt(length) * 1.35;

/* Lengths no single symbol can show. The odd eighth comes first when the note
   starts off the beat. Rests are split too, but never tied. */
function split(length: number, at: number, rest: boolean) {
  if (length === 5) return at % 2 ? [1, 4] : [4, 1];
  if (length === 3 && rest) return at % 2 ? [1, 2] : [2, 1];
  return [length];
}

function parse(bars: string[]): Raw[][] {
  let held = false;
  return bars.map((bar, index) => {
    let at = index * BAR;
    const notes = bar.split(" ").flatMap((token) => {
      const [pitch = "r", raw_length = "1", syllable] = token.split(":");
      const rest = pitch === "r";
      const parts = split(parseInt(raw_length), at, rest);
      return parts.map((length, i) => {
        const last = i === parts.length - 1;
        const tied = !rest && (!last || raw_length.endsWith("~"));
        const note: Raw = { at, pitch, length, tied, held };
        if (syllable && i === 0) note.syllable = syllable;
        held = tied;
        at += length;
        return note;
      });
    });
    if (at !== (index + 1) * BAR)
      throw new Error(`Bar "${bar}" is not ${BAR} eighths long`);
    return notes;
  });
}

const step_of = (pitch: string) =>
  (Number(pitch[1]) - 4) * 7 + LETTERS.indexOf(pitch[0] ?? "") - 2;

const midi_of = (pitch: string) =>
  (Number(pitch[1]) + 1) * 12 +
  (SEMITONES[LETTERS.indexOf(pitch[0] ?? "")] ?? 0);

/* How far each note sits from the next, long enough for its words. */
function spacing(bar: Raw[]) {
  return bar.map((note, i) => {
    const next = bar[i + 1];
    const words =
      (text_width(note.syllable ?? "") + text_width(next?.syllable ?? "")) / 2;
    const gap = note.syllable && next?.syllable ? 0.75 : 0.3;
    return Math.max(natural(note.length), words ? words + gap : 0);
  });
}

const BAR_LEAD = 1.7;

const bar_lead = (bar: Raw[]) =>
  Math.max(BAR_LEAD, text_width(bar[0]?.syllable ?? "") / 2 + 0.45);

const bar_width = (bar: Raw[]) =>
  bar_lead(bar) + spacing(bar).reduce((sum, width) => sum + width, 0);

export function engrave(bars: string[], options: Options): System[] {
  const parsed = parse(bars);
  const systems: { bars: Raw[][]; first: number }[] = [];
  const head = (first: number) =>
    4.4 + (first === 0 && options.signature ? 3.6 : 0);

  parsed.forEach((bar, index) => {
    const current = systems.at(-1);
    const used = current
      ? head(current.first) +
        [...current.bars, bar].reduce((sum, b) => sum + bar_width(b), 0)
      : Infinity;
    if (!current || used > (options.system ?? Infinity))
      systems.push({ bars: [bar], first: index });
    else current.bars.push(bar);
  });

  return systems.map(({ bars: group, first }) => {
    const opening = Boolean(options.system) || options.signature;
    const start = opening ? head(first) : 0;
    const wide = group.reduce((sum, bar) => sum + bar_width(bar), 0);
    const target = options.system ?? options.width ?? 0;
    const stretch = Math.max(1, (target - start) / wide);

    const system: System = {
      width: start + wide * stretch,
      notes: [],
      rests: [],
      beams: [],
      bars: [],
      hyphens: [],
      knots: [],
      opening,
    };

    let x = start;
    group.forEach((bar, offset) => {
      const index = first + offset;
      const from = x;
      const gaps = spacing(bar);
      const drafted = index < (options.drafted ?? 0);
      x += bar_lead(bar) * stretch;
      const placed: Note[] = [];
      bar.forEach((raw, i) => {
        system.knots.push([raw.at, x]);
        if (raw.pitch === "r")
          system.rests.push({
            x: raw.length === BAR ? from + (bar_width(bar) * stretch) / 2 : x,
            length: raw.length,
          });
        else {
          const step = step_of(raw.pitch);
          const note: Note = {
            at: raw.at,
            x,
            y: 4 - step / 2,
            length: raw.length,
            midi: midi_of(raw.pitch),
            up: step < 4,
            flag: raw.length === 1,
            held: raw.held,
            drafted,
            ledgers: [...(step <= -2 ? [5] : []), ...(step >= 10 ? [-1] : [])],
          };
          if (raw.syllable) note.syllable = raw.syllable.replace(/-$/, "");
          if (raw.tied) note.tie = "";
          placed.push(note);
          if (raw.syllable?.endsWith("-")) {
            const next = bar[i + 1];
            const half = text_width(note.syllable ?? "") / 2;
            const after = next
              ? x +
                (gaps[i] ?? 0) * stretch -
                text_width(next.syllable ?? "") / 2
              : x + half + 1.4;
            system.hyphens.push((x + half + after) / 2);
          }
        }
        x += (gaps[i] ?? 0) * stretch;
      });
      system.bars.push({ index, x: from, end: x });
      add_stems(placed, system);
      system.notes.push(...placed);
    });

    system.notes.forEach((note, i) => {
      const next = system.notes[i + 1];
      if (note.tie === undefined) return;
      const end = next?.x ?? system.width;
      const y = note.y + (note.up ? 0.75 : -0.75);
      const bow = note.up ? 1.1 : -1.1;
      const middle = (note.x + end) / 2;
      note.tie = `M${note.x + 0.6} ${y}Q${middle} ${y + bow} ${end - 0.6} ${y}Q${middle} ${y + bow * 0.76} ${note.x + 0.6} ${y}Z`;
    });
    return system;
  });
}

/* Eighths that share half a bar share a beam. */
function add_stems(notes: Note[], system: System) {
  const groups: Note[][] = [];
  for (const note of notes) {
    const group = groups.at(-1);
    const last = group?.at(-1);
    const joins =
      last &&
      last.length === 1 &&
      note.length === 1 &&
      last.at + 1 === note.at &&
      Math.floor((last.at % BAR) / 4) === Math.floor((note.at % BAR) / 4);
    if (group && joins) group.push(note);
    else groups.push([note]);
  }

  for (const group of groups) {
    const [head] = group;
    const tail = group.at(-1);
    if (!head || !tail) continue;
    if (group.length === 1) {
      if (head.length < BAR) head.stem = head.y + (head.up ? -STEM : STEM);
      continue;
    }
    const mean = group.reduce((sum, note) => sum + note.y, 0) / group.length;
    const up = mean > 2;
    const span = tail.x - head.x;
    const slope = Math.max(-0.9, Math.min(0.9, (tail.y - head.y) * 0.5)) / span;
    const reach = group.map(
      (note) => note.y + (up ? -1 : 1) * 3 - slope * (note.x - head.x),
    );
    const base = up ? Math.min(...reach) : Math.max(...reach);
    const side = up ? 0.56 : -0.56;
    for (const note of group) {
      note.up = up;
      note.flag = false;
      note.stem = base + slope * (note.x - head.x);
    }
    const thick = up ? 0.5 : -0.5;
    const left = head.x + side - 0.06;
    const right = tail.x + side + 0.06;
    const end = base + slope * span;
    system.beams.push({
      drafted: head.drafted,
      points: `${left},${base} ${right},${end} ${right},${end + thick} ${left},${base + thick}`,
    });
  }
}
