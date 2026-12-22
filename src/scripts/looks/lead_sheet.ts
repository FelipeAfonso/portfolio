/* Lead sheet: scrolling moves a playhead through the tune. Press play and the
   page scrolls itself in time; take over the scroll and the sound follows you. */

type Event = { time: number; x: number; midi: number[]; note?: SVGGElement };
type Knot = { time: number; x: number; score: SVGSVGElement };

const EIGHTH = 0.212;

const CHORDS: Record<string, { bass: number; notes: number[] }> = {
  G: { bass: 43, notes: [55, 59, 62, 66] },
  Em: { bass: 40, notes: [55, 59, 62, 64] },
  Am: { bass: 45, notes: [55, 60, 64] },
  B: { bass: 47, notes: [57, 63, 66] },
  C: { bass: 48, notes: [55, 59, 64] },
  D: { bass: 50, notes: [54, 60, 64] },
};

const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

/* Karplus-Strong: a burst of noise going round a short loop sounds like nylon. */
function make_guitar() {
  const context = new AudioContext();
  const out = context.createDynamicsCompressor();
  const tone = context.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 3200;
  tone.connect(out).connect(context.destination);
  const strings = new Map<number, AudioBuffer>();

  const string_for = (midi: number) => {
    const known = strings.get(midi);
    if (known) return known;
    const rate = context.sampleRate;
    const period = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)));
    const buffer = context.createBuffer(1, rate * 1.8, rate);
    const wave = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < period; i++) {
      last = last * 0.55 + (Math.random() * 2 - 1) * 0.45;
      wave[i] = last;
    }
    for (let i = period; i < wave.length; i++)
      wave[i] =
        ((wave[i - period] ?? 0) + (wave[i - period - 1] ?? 0)) * 0.4985;
    strings.set(midi, buffer);
    return buffer;
  };

  return {
    context,
    pluck(midi: number, volume: number, delay = 0) {
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = string_for(midi);
      gain.gain.value = volume;
      source.connect(gain).connect(tone);
      source.start(context.currentTime + delay);
    },
  };
}

export function start_lead_sheet() {
  const stage = document.querySelector<HTMLElement>("#stage");
  const track = document.querySelector<HTMLElement>("#track");
  const marker = document.querySelector<HTMLElement>("#marker");
  const play = document.querySelector<HTMLButtonElement>("#play");
  if (!stage || !track || !marker || !play) return;

  const phrases = [...track.querySelectorAll<HTMLElement>("[data-phrase]")];
  const form_links = [
    ...document.querySelectorAll<HTMLAnchorElement>("[data-form]"),
  ];
  const sideways = matchMedia(
    "(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)",
  );
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  let events: Event[] = [];
  let knots: Knot[] = [];
  let travel = 0;
  let from = 0;
  let to = 1;
  let guitar: ReturnType<typeof make_guitar> | null = null;
  let playing = false;
  let time = 0;
  let last_x = 0;
  let last_frame = 0;
  let expected_scroll = -1;

  const time_to_x = (moment: number) => {
    const after = knots.findIndex((knot) => knot.time > moment);
    const b = knots[after];
    const a = knots[after - 1];
    if (!a || !b) return after === 0 ? from : to;
    return a.x + ((b.x - a.x) * (moment - a.time)) / (b.time - a.time);
  };
  const x_to_time = (x: number) => {
    const after = knots.findIndex((knot) => knot.x > x);
    const b = knots[after];
    const a = knots[after - 1];
    if (!a || !b) return after === 0 ? 0 : (knots.at(-1)?.time ?? 0);
    return a.time + ((b.time - a.time) * (x - a.x)) / (b.x - a.x);
  };

  const measure = () => {
    events = [];
    knots = [];
    let start = 0;
    const shift = track.getBoundingClientRect().left;
    for (const phrase of phrases) {
      const harmony = JSON.parse(phrase.dataset["harmony"] ?? "[]") as string[];
      const scores = phrase.querySelectorAll<SVGSVGElement>(
        sideways.matches ? ".wide .score" : ".stacked .score",
      );
      for (const score of scores) {
        const box = score.getBoundingClientRect();
        const unit = box.width / score.viewBox.baseVal.width;
        const raw = JSON.parse(score.dataset["knots"] ?? "[]") as [
          number,
          number,
        ][];
        const x_at = new Map(
          raw.map(([at, x]) => [at, box.left - shift + x * unit]),
        );
        for (const [at, x] of x_at) knots.push({ time: start + at, x, score });
        for (const note of score.querySelectorAll<SVGGElement>(
          ".note:not([data-held])",
        )) {
          const at = Number(note.dataset["at"]);
          events.push({
            time: start + at,
            x: x_at.get(at) ?? 0,
            midi: [Number(note.dataset["midi"])],
            note,
          });
        }
      }
      harmony.forEach((name, bar) => {
        const chord = CHORDS[name];
        if (!chord) return;
        const at = start + bar * 8;
        events.push({ time: at, x: 0, midi: [chord.bass] });
        events.push({ time: at + 3, x: 0, midi: chord.notes });
        events.push({ time: at + 4, x: 0, midi: [chord.bass + 7] });
        events.push({ time: at + 6, x: 0, midi: chord.notes });
      });
      start += harmony.length * 8;
    }
    from = knots[0]?.x ?? 0;
    const last = knots.at(-1);
    to = track.scrollWidth - 24;
    if (last && sideways.matches)
      knots.push({ time: start, x: to, score: last.score });
    else if (last)
      knots.push({ time: start, x: last.x + 1, score: last.score });
    events.sort((a, b) => a.time - b.time);

    travel = track.scrollWidth - innerWidth;
    stage.style.height = sideways.matches ? `${travel + innerHeight}px` : "";
    if (!sideways.matches) track.style.translate = "";
    render();
  };

  const scroll_for = (x: number) => ((x - from) / (to - from)) * travel;

  const sound = (event: Event) => {
    if (!guitar) return;
    if (event.note) guitar.pluck((event.midi[0] ?? 60) + 0, 0.85);
    else if (event.midi.length === 1) guitar.pluck(event.midi[0] ?? 43, 0.6);
    else event.midi.forEach((midi, i) => guitar?.pluck(midi, 0.2, i * 0.012));
  };

  const hit = (note: SVGGElement) => {
    note.dataset["now"] = "";
    setTimeout(() => delete note.dataset["now"], 190);
  };

  /* Everything written between two moments, whichever way we crossed them. */
  const cross = (a: number, b: number) => {
    const low = Math.min(a, b);
    const high = Math.max(a, b);
    const crossed = events.filter(
      (event) => event.time > low && event.time <= high,
    );
    for (const event of crossed.slice(-7)) {
      if (event.note) hit(event.note);
      sound(event);
    }
  };

  function render() {
    if (!sideways.matches || !track || !marker) return;
    const progress = clamp(scrollY / travel, 0, 1);
    const offset = progress * travel;
    const x = from + (to - from) * progress;
    track.style.translate = `${-offset}px 0`;
    marker.style.width = `${x - offset}px`;
    if (x !== last_x) {
      const now = x_to_time(x);
      cross(x_to_time(last_x), now);
      last_x = x;
      if (!playing) time = now;
    }
    const current = phrases.findLast((phrase) => phrase.offsetLeft <= x + 2);
    for (const link of form_links)
      link.toggleAttribute(
        "aria-current",
        link.hash === `#${current?.id ?? ""}`,
      );
  }

  const set_playing = (on: boolean) => {
    playing = on;
    play.dataset["on"] = guitar ? "" : undefined;
    if (!guitar) delete play.dataset["on"];
    const label = play.querySelector("span");
    if (label) label.textContent = guitar ? "Stop" : "Play";
  };

  const stop = () => {
    void guitar?.context.close();
    guitar = null;
    set_playing(false);
  };

  let shown: SVGSVGElement | undefined;
  const frame = (now: number) => {
    if (!playing) return;
    const elapsed = Math.min(0.1, (now - last_frame) / 1000);
    last_frame = now;
    const before = time;
    time += elapsed / EIGHTH;
    if (sideways.matches) {
      if (expected_scroll >= 0 && Math.abs(scrollY - expected_scroll) > 4) {
        set_playing(false);
        return;
      }
      const target = scroll_for(time_to_x(time));
      scrollTo({ top: target, behavior: "instant" });
      expected_scroll = scrollY;
    } else {
      cross(before, time);
      const score = knots.findLast((knot) => knot.time <= time)?.score;
      if (score && score !== shown) {
        shown = score;
        score.scrollIntoView({
          block: "center",
          behavior: still.matches ? "instant" : "smooth",
        });
      }
    }
    if (time >= (knots.at(-1)?.time ?? 0)) {
      stop();
      return;
    }
    requestAnimationFrame(frame);
  };

  play.addEventListener("click", () => {
    if (guitar) {
      stop();
      return;
    }
    guitar = make_guitar();
    void guitar.context.resume();
    if (!sideways.matches) {
      /* Start from the first line still on screen. */
      const visible = knots.find(
        (knot) => knot.score.getBoundingClientRect().bottom > 80,
      );
      time = (visible?.time ?? 0) - 0.01;
    } else if (scrollY >= travel - 4) {
      scrollTo({ top: 0, behavior: "instant" });
      last_x = from;
      time = 0;
    }
    /* Crossing leaves out its first moment, so strike the opening here. */
    if (sideways.matches && last_x <= from) cross(-0.01, 0);
    expected_scroll = -1;
    last_frame = performance.now();
    set_playing(true);
    requestAnimationFrame(frame);
  });

  const go_to = (phrase: HTMLElement, smooth: boolean) => {
    const behavior = smooth && !still.matches ? "smooth" : "instant";
    if (!sideways.matches) phrase.scrollIntoView({ behavior });
    else {
      const x = clamp(phrase.offsetLeft - innerWidth * 0.06, 0, travel);
      scrollTo({ top: x, behavior });
    }
  };
  addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("[data-form]");
    const phrase = link && document.querySelector<HTMLElement>(link.hash);
    if (!phrase) return;
    event.preventDefault();
    history.replaceState(null, "", link.hash);
    go_to(phrase, true);
    phrase.focus({ preventScroll: true });
  });
  /* Tabbing to a link brings its phrase on screen. */
  track.addEventListener("focusin", (event) => {
    if (!sideways.matches || !(event.target instanceof HTMLElement)) return;
    const box = event.target.getBoundingClientRect();
    const phrase = event.target.closest<HTMLElement>("[data-phrase]");
    if (phrase === event.target) return;
    if (phrase && (box.left < 0 || box.right > innerWidth))
      scrollTo({
        top: clamp(scrollY + box.left - innerWidth * 0.4, 0, travel),
        behavior: "instant",
      });
  });

  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting)
          (entry.target as SVGElement).dataset["seen"] = "";
    },
    { rootMargin: "0px 0px -30% 0px" },
  );
  for (const score of track.querySelectorAll(".stacked .score"))
    seen.observe(score);

  addEventListener("scroll", render, { passive: true });
  addEventListener("resize", measure);
  sideways.addEventListener("change", measure);
  void document.fonts.ready.then(() => {
    measure();
    const phrase =
      location.hash && document.querySelector<HTMLElement>(location.hash);
    if (phrase) go_to(phrase, false);
  });
}
