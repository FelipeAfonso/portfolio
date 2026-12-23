/* Course: draws an orienteering map from generated terrain and runs the course
   as the page scrolls. The map turns so the next leg always points up, which is
   how orienteers actually hold it. */

type Point = [number, number];
type Shape = {
  path: Path2D;
  box: [number, number, number, number];
};

const WORLD_W = 3000;
const WORLD_H = 5200;
const CELL = 20;
const COLS = WORLD_W / CELL + 1;
const ROWS = WORLD_H / CELL + 1;

/* The land stays in one quiet green family so the course is the only thing in
   full colour: the orange of a control flag. */
const INK = {
  paper: "#fafbf8",
  open: "#e6e9cf",
  rough_open: "#f0f2e3",
  slow: "#dfe8dc",
  walk: "#c1d3c1",
  fight: "#93b09b",
  water: "#9dbfcd",
  contour: "#b3ab97",
  north: "rgb(90 120 150 / 0.35)",
  black: "#1c2622",
  course: "#c93a11",
};

/* Start, seven controls, finish. Runs south to north like the page runs down. */
export const COURSE: Point[] = [
  [1380, 4620],
  [1760, 4130],
  [1180, 3700],
  [1690, 3240],
  [2060, 2720],
  [1430, 2330],
  [1010, 1820],
  [1600, 1390],
  [1420, 760],
];

/* A side path beside control 6 that ends in a loop, so Turnaround always has
   somewhere to turn around. */
const TURNING_LOOP: Point[] = [
  [860, 2080],
  [950, 1900],
  ...Array.from({ length: 9 }, (_, i): Point => {
    const angle = Math.PI * (0.5 + i / 4);
    return [930 + Math.cos(angle) * 68, 1680 + Math.sin(angle) * 68];
  }),
];

function make_random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make_noise(seed: number) {
  const random = make_random(seed);
  const size = 256;
  const lattice = Float32Array.from({ length: size * size }, () => random());
  const at = (x: number, y: number) =>
    lattice[(y & 255) * size + (x & 255)] ?? 0;
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const single = (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = ease(x - xi);
    const v = ease(y - yi);
    const top = at(xi, yi) * (1 - u) + at(xi + 1, yi) * u;
    const low = at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u;
    return top * (1 - v) + low * v;
  };
  return (x: number, y: number, octaves: number) => {
    let sum = 0;
    let amp = 0.5;
    let total = 0;
    for (let o = 0; o < octaves; o++) {
      sum += single(x * 2 ** o + o * 17.3, y * 2 ** o + o * 9.1) * amp;
      total += amp;
      amp *= 0.48;
    }
    return sum / total;
  };
}

function make_field(sample: (x: number, y: number) => number) {
  const field = new Float32Array(COLS * ROWS);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      field[r * COLS + c] = sample(c * CELL, r * CELL);
  return field;
}

/* Marching squares, with the segments chained into smooth lines. */
function trace(field: Float32Array, level: number, closed: boolean): Shape[] {
  const points = new Map<number, Point>();
  const links = new Map<number, number[]>();
  const value = (c: number, r: number) =>
    closed && (c === 0 || r === 0 || c === COLS - 1 || r === ROWS - 1)
      ? -1
      : (field[r * COLS + c] ?? 0);
  const cross = (c: number, r: number, vertical: boolean) => {
    const id = (r * COLS + c) * 2 + (vertical ? 1 : 0);
    if (!points.has(id)) {
      const a = value(c, r);
      const b = vertical ? value(c, r + 1) : value(c + 1, r);
      const t = (level - a) / (b - a);
      points.set(
        id,
        vertical ? [c * CELL, (r + t) * CELL] : [(c + t) * CELL, r * CELL],
      );
    }
    return id;
  };
  const link = (a: number, b: number) => {
    links.set(a, [...(links.get(a) ?? []), b]);
    links.set(b, [...(links.get(b) ?? []), a]);
  };

  for (let r = 0; r < ROWS - 1; r++) {
    for (let c = 0; c < COLS - 1; c++) {
      const tl = value(c, r) > level;
      const tr = value(c + 1, r) > level;
      const br = value(c + 1, r + 1) > level;
      const bl = value(c, r + 1) > level;
      const crossings: number[] = [];
      if (tl !== tr) crossings.push(cross(c, r, false));
      if (tr !== br) crossings.push(cross(c + 1, r, true));
      if (br !== bl) crossings.push(cross(c, r + 1, false));
      if (bl !== tl) crossings.push(cross(c, r, true));
      const [a, b, d, e] = crossings;
      if (a !== undefined && b !== undefined) {
        if (d !== undefined && e !== undefined) {
          if (tl) {
            link(a, b);
            link(d, e);
          } else {
            link(a, e);
            link(b, d);
          }
        } else link(a, b);
      }
    }
  }

  const shapes: Shape[] = [];
  const seen = new Set<number>();
  const walk = (start: number) => {
    const line: Point[] = [];
    let current: number | undefined = start;
    while (current !== undefined && !seen.has(current)) {
      seen.add(current);
      line.push(points.get(current) ?? [0, 0]);
      current = links.get(current)?.find((id) => !seen.has(id));
    }
    if (line.length < 7) return;
    const loop = (links.get(start)?.length ?? 0) > 1;
    shapes.push(smooth(line, loop));
  };
  for (const [id, ends] of links) if (ends.length === 1) walk(id);
  for (const id of links.keys()) if (!seen.has(id)) walk(id);
  return shapes;
}

function smooth(line: Point[], loop: boolean): Shape {
  const path = new Path2D();
  const box: Shape["box"] = [Infinity, Infinity, -Infinity, -Infinity];
  const count = line.length;
  const get = (i: number) => line[(i + count) % count] ?? [0, 0];
  const mid = (a: Point, b: Point): Point => [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
  ];
  for (const [x, y] of line) {
    box[0] = Math.min(box[0], x);
    box[1] = Math.min(box[1], y);
    box[2] = Math.max(box[2], x);
    box[3] = Math.max(box[3], y);
  }
  const first = loop ? mid(get(-1), get(0)) : get(0);
  path.moveTo(...first);
  const last = loop ? count : count - 1;
  for (let i = 0; i < last; i++)
    path.quadraticCurveTo(...get(i), ...mid(get(i), get(i + 1)));
  if (loop) path.closePath();
  else path.lineTo(...get(count - 1));
  return { path, box };
}

function build_terrain() {
  const hills = make_noise(41);
  const cover = make_noise(907);
  const height = make_field((x, y) => {
    const base = hills(x / 520, y / 520, 5);
    const ridge = 1 - Math.abs(hills(x / 900 + 40, y / 900 + 12, 3) * 2 - 1);
    return base * 0.75 + ridge * 0.25;
  });
  const growth = make_field((x, y) => cover(x / 330, y / 330, 4));
  const clearing = make_field((x, y) => cover(x / 420 + 60, y / 420 + 31, 3));
  const lowland = height.map((h) => 1 - h);

  const contours: { shapes: Shape[]; index: boolean }[] = [];
  let step = 0;
  for (let level = 0.24; level < 0.86; level += 0.0165)
    contours.push({
      shapes: trace(height, level, false),
      index: step++ % 5 === 0,
    });

  const height_at = (x: number, y: number) => {
    const c = Math.min(COLS - 2, Math.max(0, Math.floor(x / CELL)));
    const r = Math.min(ROWS - 2, Math.max(0, Math.floor(y / CELL)));
    return height[r * COLS + c] ?? 0;
  };

  const random = make_random(12);
  const boulders: Point[] = [];
  const knolls: Point[] = [];
  while (boulders.length < 260)
    boulders.push([random() * WORLD_W, random() * WORLD_H]);
  while (knolls.length < 90)
    knolls.push([random() * WORLD_W, random() * WORLD_H]);

  /* Streams simply run downhill until they stop dropping. */
  const streams: Shape[] = [];
  for (let s = 0; s < 70; s++) {
    let x = random() * WORLD_W;
    let y = random() * WORLD_H;
    const line: Point[] = [[x, y]];
    let lowest = Infinity;
    for (let i = 0; i < 90; i++) {
      const reach = CELL * 1.5;
      const dx = height_at(x + reach, y) - height_at(x - reach, y);
      const dy = height_at(x, y + reach) - height_at(x, y - reach);
      const size = Math.hypot(dx, dy);
      if (size < 0.002) break;
      x -= (dx / size) * CELL;
      y -= (dy / size) * CELL;
      if (x < 0 || y < 0 || x > WORLD_W || y > WORLD_H) break;
      const here = height_at(x, y);
      if (here > lowest) break;
      lowest = here;
      line.push([x, y]);
    }
    if (line.length > 9) streams.push(smooth(line, false));
  }

  const paths = [
    [
      [-50, 4800],
      [600, 4460],
      [1240, 4420],
      [1900, 4540],
      [2500, 4260],
      [3050, 4330],
    ],
    [
      [700, 5250],
      [860, 4300],
      [820, 3640],
      [1320, 3300],
      [1300, 2700],
      [1800, 2380],
      [2420, 2300],
      [3050, 1980],
    ],
    [
      [-50, 2900],
      [700, 2820],
      [1300, 2700],
    ],
    [
      [1800, 2380],
      [1720, 1840],
      [1980, 1300],
      [1800, 700],
      [2060, -50],
    ],
    [
      [-50, 1500],
      [560, 1540],
      [1180, 1140],
      [1980, 1300],
    ],
    [
      [2500, 4260],
      [2440, 3500],
      [2560, 2900],
      [2420, 2300],
    ],
    TURNING_LOOP,
  ].map((line) => spline(line as Point[]));

  return {
    contours,
    streams,
    paths,
    boulders,
    knolls,
    cover: [
      { ink: INK.rough_open, shapes: trace(clearing, 0.57, true) },
      { ink: INK.open, shapes: trace(clearing, 0.63, true) },
      { ink: INK.slow, shapes: trace(growth, 0.57, true) },
      { ink: INK.walk, shapes: trace(growth, 0.63, true) },
      { ink: INK.fight, shapes: trace(growth, 0.69, true) },
    ],
    water: trace(lowland, 0.655, true),
  };
}

function spline_points(line: Point[], per_leg: number): Point[] {
  const out: Point[] = [];
  const get = (i: number) =>
    line[Math.min(line.length - 1, Math.max(0, i))] ?? [0, 0];
  for (let i = 0; i < line.length - 1; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    for (let s = 0; s < per_leg; s++) {
      const t = s / per_leg;
      const at = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  out.push(get(line.length - 1));
  return out;
}

function spline(line: Point[]): Shape {
  return smooth(spline_points(line, 14), false);
}

/* A leg bends off the straight line, as route choices do. The camera follows
   this bend; `wobble` adds the rough ground that only the runner feels. */
function leg_point(leg: number, t: number, wobble: number): Point {
  const [ax, ay] = COURSE[leg] ?? [0, 0];
  const [bx, by] = COURSE[leg + 1] ?? [ax, ay];
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const bow = (leg % 2 ? -1 : 1) * 74;
  const off = (Math.sin(Math.PI * t) * (bow + wobble)) / length;
  return [
    ax + (bx - ax) * t - (by - ay) * off,
    ay + (by - ay) * t + (bx - ax) * off,
  ];
}

/* The line actually run, with every small swerve in it. */
const LEG_STEPS = 60;
function build_track() {
  const wander = make_noise(77);
  const track: Point[] = [];
  for (let i = 0; i < COURSE.length - 1; i++) {
    for (let s = 0; s < LEG_STEPS; s++) {
      const t = s / LEG_STEPS;
      track.push(leg_point(i, t, (wander(i * 9 + t * 7, 3, 3) - 0.5) * 190));
    }
  }
  track.push(COURSE[COURSE.length - 1] ?? [0, 0]);
  return track;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const glide = (t: number) => t * t * (3 - 2 * t);

export function start_course() {
  const canvas = document.querySelector<HTMLCanvasElement>("#course-map");
  const context = canvas?.getContext("2d");
  if (!canvas || !context) return;
  const stations = [
    ...document.querySelectorAll<HTMLElement>("[data-station]"),
  ];
  const needle = document.querySelector<HTMLElement>("#course-needle");
  const nav = document.querySelector<HTMLElement>("#course-nav");
  const list = document.querySelector<HTMLElement>("#course-list");
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>("#course-list a"),
  ];
  const legs = [...document.querySelectorAll("#course-list line")];
  const here = document.querySelector<HTMLElement>("#course-here");
  const here_mark = document.querySelector<HTMLElement>("#course-here-mark");
  const back = document.querySelector<HTMLAnchorElement>("#course-back");
  const next = document.querySelector<HTMLAnchorElement>("#course-next");
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const terrain = build_terrain();
  const track = build_track();
  let width = 0;
  let height = 0;
  let ratio = 1;
  let shown = -1;
  let camera_t = 0;
  let camera_speed = 0;
  let last_time = 0;

  const headings = COURSE.map((point, i) => {
    const next = COURSE[i + 1];
    if (!next) return 0;
    return Math.atan2(next[0] - point[0], point[1] - next[1]);
  });

  const read_scroll = () => {
    const middle = innerHeight / 2;
    let previous_bottom = -Infinity;
    for (let i = 0; i < stations.length; i++) {
      const box = stations[i]?.getBoundingClientRect();
      if (!box) continue;
      /* Hold still while a sheet is being read, run between sheets. */
      const edge = Math.min(box.height * 0.2, width >= 900 ? 120 : 70);
      const top = box.top + edge;
      const bottom = box.bottom - edge;
      if (middle < top) {
        if (i === 0) return 0;
        return (
          i - 1 + clamp((middle - previous_bottom) / (top - previous_bottom))
        );
      }
      if (middle <= bottom) return i;
      previous_bottom = bottom;
    }
    return stations.length - 1;
  };

  const camera_at = (t: number) => {
    const leg = Math.min(COURSE.length - 2, Math.floor(t));
    const part = t - leg;
    const eased = glide(part);
    const [x, y] = leg_point(leg, eased, 0);
    const wide = width >= 900;
    const zoom_out = 1 - Math.sin(Math.PI * part) * 0.16;
    const hero = glide(clamp(1 - t * 1.6));
    return {
      x,
      y,
      turn: -mix(
        headings[leg] ?? 0,
        headings[leg + 1] ?? 0,
        glide(clamp((part - 0.4) / 0.6)),
      ),
      /* On a phone, start closer in so control 1 stays above the headline. */
      zoom: (wide ? 1.18 : mix(0.8, 1.34, hero)) * zoom_out,
      focus_x: width * (wide ? mix(0.27, 0.53, hero) : mix(0.5, 0.74, hero)),
      focus_y: height * (wide ? mix(0.56, 0.84, hero) : mix(0.3, 0.88, hero)),
      index: (leg + eased) * LEG_STEPS,
    };
  };

  type Camera = ReturnType<typeof camera_at>;

  const draw = (cam: Camera) => {
    const c = context;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.fillStyle = INK.paper;
    c.fillRect(0, 0, width, height);
    c.translate(cam.focus_x, cam.focus_y);
    c.rotate(cam.turn);
    c.scale(cam.zoom, cam.zoom);
    c.translate(-cam.x, -cam.y);

    const reach = Math.hypot(width, height) / cam.zoom;
    const near = ([x0, y0, x1, y1]: Shape["box"]) =>
      x1 > cam.x - reach &&
      x0 < cam.x + reach &&
      y1 > cam.y - reach &&
      y0 < cam.y + reach;
    const near_point = ([x, y]: Point) =>
      Math.abs(x - cam.x) < reach && Math.abs(y - cam.y) < reach;

    /* Nested patches have holes, so a whole layer fills as one even-odd shape. */
    for (const layer of terrain.cover) {
      const all = new Path2D();
      for (const shape of layer.shapes)
        if (near(shape.box)) all.addPath(shape.path);
      c.fillStyle = layer.ink;
      c.fill(all, "evenodd");
    }

    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = INK.contour;
    for (const { shapes, index } of terrain.contours) {
      c.lineWidth = index ? 2.4 : 1.15;
      for (const shape of shapes) if (near(shape.box)) c.stroke(shape.path);
    }
    c.fillStyle = INK.contour;
    for (const point of terrain.knolls)
      if (near_point(point)) {
        c.beginPath();
        c.arc(point[0], point[1], 3.6, 0, 7);
        c.fill();
      }

    c.strokeStyle = INK.water;
    c.lineWidth = 2;
    for (const stream of terrain.streams)
      if (near(stream.box)) c.stroke(stream.path);
    const lakes = new Path2D();
    for (const shape of terrain.water)
      if (near(shape.box)) lakes.addPath(shape.path);
    c.fillStyle = INK.water;
    c.fill(lakes, "evenodd");
    c.strokeStyle = INK.black;
    c.lineWidth = 1.4;
    c.stroke(lakes);

    c.lineWidth = 2.6;
    c.setLineDash([13, 7]);
    for (const path of terrain.paths) if (near(path.box)) c.stroke(path.path);
    c.setLineDash([]);
    c.fillStyle = INK.black;
    for (const point of terrain.boulders)
      if (near_point(point)) {
        c.beginPath();
        c.arc(point[0], point[1], 3, 0, 7);
        c.fill();
      }

    /* Magnetic north lines, so the turn of the map can be read. */
    c.strokeStyle = INK.north;
    c.lineWidth = 1;
    c.beginPath();
    for (let x = 0; x <= WORLD_W; x += 300) {
      c.moveTo(x, -200);
      c.lineTo(x, WORLD_H + 200);
    }
    c.stroke();

    draw_course(c, cam.turn);
    draw_track(c, cam.index);
  };

  const RING = 34;
  const draw_course = (c: CanvasRenderingContext2D, turn: number) => {
    c.strokeStyle = INK.course;
    c.lineWidth = 3.5;
    COURSE.forEach(([x, y], i) => {
      const next = COURSE[i + 1];
      if (next) {
        const angle = Math.atan2(next[1] - y, next[0] - x);
        const gap = RING + 6;
        c.beginPath();
        c.moveTo(x + Math.cos(angle) * gap, y + Math.sin(angle) * gap);
        c.lineTo(
          next[0] - Math.cos(angle) * gap,
          next[1] - Math.sin(angle) * gap,
        );
        c.stroke();
        if (i === 0) {
          c.beginPath();
          for (let k = 0; k < 3; k++) {
            const a = angle + (k * Math.PI * 2) / 3;
            c.lineTo(x + Math.cos(a) * RING, y + Math.sin(a) * RING);
          }
          c.closePath();
          c.stroke();
          return;
        }
      } else {
        c.beginPath();
        c.arc(x, y, RING * 0.66, 0, 7);
        c.stroke();
      }
      c.beginPath();
      c.arc(x, y, RING, 0, 7);
      c.stroke();
      if (!next) return;
      c.save();
      c.translate(x, y);
      c.rotate(-turn);
      c.font = "700 46px 'Familjen Grotesk Variable', sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.lineWidth = 9;
      c.strokeStyle = "#fff";
      c.strokeText(String(i), 58, -40);
      c.fillStyle = INK.course;
      c.fillText(String(i), 58, -40);
      c.restore();
      c.strokeStyle = INK.course;
      c.lineWidth = 3.5;
    });
  };

  const draw_track = (c: CanvasRenderingContext2D, index: number) => {
    const end = Math.floor(index);
    const run = new Path2D();
    track.slice(0, end + 1).forEach((point) => run.lineTo(...point));
    const a = track[end] ?? [0, 0];
    const b = track[end + 1] ?? a;
    const head: Point = [
      mix(a[0], b[0], index - end),
      mix(a[1], b[1], index - end),
    ];
    run.lineTo(...head);
    c.strokeStyle = "#fff";
    c.lineWidth = 11;
    c.stroke(run);
    c.strokeStyle = INK.course;
    c.lineWidth = 6;
    c.stroke(run);
    c.beginPath();
    c.arc(head[0], head[1], 10, 0, 7);
    c.fillStyle = INK.course;
    c.fill();
    c.strokeStyle = "#fff";
    c.lineWidth = 4;
    c.stroke();
  };

  let marked = -1;
  const mark_nav = (t: number) => {
    const current = Math.round(t);
    if (current === marked) return;
    marked = current;
    nav?.toggleAttribute("data-on", current > 0);
    links.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    legs.forEach((leg, i) => leg.toggleAttribute("data-run", i < current));
    const link = links[current];
    const name = link?.querySelector("span")?.textContent ?? "";
    if (here) here.textContent = current === 0 ? "The course" : name;
    here_mark?.replaceChildren(
      ...(link?.querySelector("b")?.cloneNode(true).childNodes ?? []),
    );
    const point_to = (arrow: HTMLAnchorElement | null, stop: number) => {
      const href = links[stop]?.getAttribute("href");
      if (href) arrow?.setAttribute("href", href);
      else arrow?.removeAttribute("href");
      if (arrow) arrow.hidden = false;
    };
    point_to(back, current - 1);
    point_to(next, current + 1);
  };
  list?.addEventListener("click", () => {
    if (list.matches(":popover-open")) list.hidePopover();
  });

  /* A critically damped spring. Wheel notches arrive as jumps, and this turns
     them into one glide at the same pace on any refresh rate from 20 fps up.
     A longer stall is cut short in tick, so the map resumes without a jolt. */
  const SPRING = 9;
  const follow = (aim: number, seconds: number) => {
    const gap = camera_t - aim;
    const push = (camera_speed + SPRING * gap) * seconds;
    const fade = Math.exp(-SPRING * seconds);
    camera_speed = (camera_speed - SPRING * push) * fade;
    camera_t = aim + (gap + push) * fade;
    if (Math.abs(aim - camera_t) < 0.0004 && Math.abs(camera_speed) < 0.004) {
      camera_t = aim;
      camera_speed = 0;
    }
  };

  /* A jump to another stop. One leg away is run along the course; anything
     further lifts off and flies straight there. */
  type Jump = {
    from: Camera;
    from_t: number;
    began: number;
    seconds: number;
    legs: number;
    flies: boolean;
  };
  let jump: Jump | undefined;
  let camera = camera_at(0);
  let last_target = 0;

  const travel = (going: Jump, target: number, now: number) => {
    const part = clamp((now - going.began) / 1000 / going.seconds);
    const eased = glide(part);
    camera_t = mix(going.from_t, target, eased);
    camera_speed = 0;
    if (part === 1) jump = undefined;
    const end = camera_at(going.flies ? target : camera_t);
    if (!going.flies) return end;
    const { from } = going;
    const lift = Math.sin(Math.PI * eased) * Math.min(0.5, going.legs * 0.16);
    return {
      x: mix(from.x, end.x, eased),
      y: mix(from.y, end.y, eased),
      turn: mix(from.turn, end.turn, eased),
      zoom: mix(from.zoom, end.zoom, eased) * (1 - lift),
      focus_x: mix(from.focus_x, end.focus_x, eased),
      focus_y: mix(from.focus_y, end.focus_y, eased),
      index: mix(from.index, end.index, eased),
    };
  };

  const tick = (now: number) => {
    const target = read_scroll();
    const seconds = clamp((now - last_time) / 1000, 0, 0.05);
    last_time = now;
    if (still.matches) {
      jump = undefined;
      camera_t = Math.round(target);
      camera_speed = 0;
    } else if (Math.abs(target - last_target) > 0.5) {
      const distance = Math.abs(target - camera_t);
      jump = {
        from: camera,
        from_t: camera_t,
        began: now,
        seconds: Math.min(1.5, 0.9 + distance * 0.1),
        legs: distance,
        flies: distance > 1.2 || jump !== undefined,
      };
    } else if (!jump) follow(target, seconds);
    last_target = target;

    if (jump || camera_t !== shown) {
      camera = jump ? travel(jump, target, now) : camera_at(camera_t);
      shown = camera_t;
      draw(camera);
      if (needle) needle.style.rotate = `${(camera.turn * 180) / Math.PI}deg`;
      mark_nav(target);
    }
    requestAnimationFrame(tick);
  };

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    shown = -1;
  };
  addEventListener("resize", resize);
  resize();
  camera_t = last_target = read_scroll();
  camera = camera_at(camera_t);
  void document.fonts.ready.then(() => (shown = -1));
  requestAnimationFrame(tick);
}
