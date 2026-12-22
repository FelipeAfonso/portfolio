import type { LookKey } from "../../../content/looks";

/* The tune, one string per bar of 4/4 in G. A note is pitch:eighths:syllable,
   "r" rests, and "~" after the length ties it to the next note. Every F is sharp. */

export type Phrase = {
  key: LookKey | "intro" | "coda";
  mark: string;
  bars: string[];
  harmony: string[];
  /* Red pencil under a bar that has no words. */
  remark: { bar: number; text: string };
  /* Bars written in pencil rather than ink. */
  drafted?: number;
};

export const phrases: Phrase[] = [
  {
    key: "intro",
    mark: "Intro",
    bars: [
      "r:2 D4:1:I G4:3:work A4:2:like",
      "B4:1:an D5:1:em- C5:1:bed- A4:2:ded B4:3:pro-",
      "G4:3:duct E4:3:team A4:2:of",
      "G4:8:one.",
      "r:2 B4:1 D5:1 E5:1 D5:1 B4:2",
    ],
    harmony: ["G", "Am", "C", "G", "D"],
    remark: { bar: 4, text: "keep going" },
  },
  {
    key: "niterra",
    mark: "A",
    bars: [
      "r:3 D4:1:A G4:2:ven- F4:2:ture",
      "E4:3:fund’s B4:5:week,",
      "r:2 C5:1:out B4:1:of A4:4:eight",
      "D5:3:spread- B4:5:sheets",
      "E5:1 D5:1 C5:1 B4:1 A4:1 G4:1 F4:1 E4:1",
      "D4:8",
    ],
    harmony: ["G", "Em", "Am", "D", "C", "G"],
    remark: { bar: 4, text: "eight into one" },
  },
  {
    key: "crisalida",
    mark: "B",
    drafted: 2,
    bars: [
      "r:3 B4:1:The C5:1:as- D5:2:sis- B4:1:tant",
      "E5:6:drafts. r:2",
      "r:1 E4:1:The F4:1:pro- G4:2:fes- A4:1:sion- B4:2:al",
      "E4:8:signs.",
      "B4:2 G4:2 F4:2 D4:2",
      "E4:8",
    ],
    harmony: ["Em", "Am", "B", "Em", "Am", "Em"],
    remark: { bar: 4, text: "pencil first, then ink" },
  },
  {
    key: "writequit",
    mark: "C",
    bars: [
      "G4:2:Tasks, B4:2:time r:1 A4:1:and B4:1:in- C5:1:voi-",
      "D5:3:ces r:1 B4:1:with- A4:2:out G4:1:lea-",
      "A4:1:ving F4:1:the G4:3:key- E4:3:board",
      "A4:2 G4:2 B4:2 A4:2",
      "G4:8",
    ],
    harmony: ["G", "Em", "Am", "D", "G"],
    remark: { bar: 3, text: "h j k l" },
  },
  {
    key: "pondera",
    mark: "D",
    bars: [
      "E5:3:Paste D5:1:a B4:2:list- G4:2:ing.",
      "r:4 A4:2:Find B4:2:out",
      "C5:1:if B4:1:it’s A4:2:the D5:4~:one.",
      "D5:8",
      "B4:1 D5:1 r:2 B4:1 D5:1 r:2",
    ],
    harmony: ["C", "Am", "D", "G", "G"],
    remark: { bar: 4, text: "now both of you" },
  },
  {
    key: "flora",
    mark: "E",
    bars: [
      "D4:3:Farm G4:5:maps",
      "r:1 B4:1:that D5:4:work B4:1:where A4:1:the",
      "G4:2:sig- E4:2:nal G4:2:does- D4:2:n’t",
      "r:8",
      "r:8",
      "D4:1 G4:1 B4:1 D5:1 G5:4",
    ],
    harmony: ["G", "G", "C", "", "", "G"],
    remark: { bar: 3, text: "no signal, keep counting" },
  },
  {
    key: "homeoptions",
    mark: "F",
    bars: [
      "r:1 B4:1:The E5:2:C E5:2:R E5:2:M",
      "r:1 D5:1:a B4:3:call G4:3:floor",
      "A4:3:lives B4:5:in",
      "E5:1 B4:1 E5:1 B4:1 r:4",
      "E4:8",
    ],
    harmony: ["Em", "C", "D", "Em", "Em"],
    remark: { bar: 3, text: "pick up!" },
  },
  {
    key: "liftup",
    mark: "G",
    bars: [
      "G4:1:Some- A4:1:thing B4:4:real r:1 A4:1:to",
      "B4:2:put C5:1:in D5:3:front B4:2:of",
      "A4:2:in- D5:3:ves- G4:3:tors",
      "D4:2 G4:2 B4:2 D5:2",
    ],
    harmony: ["G", "C", "D", "G"],
    remark: { bar: 3, text: "build" },
  },
  {
    key: "games",
    mark: "Solo",
    bars: [
      "r:1 E4:1:A G4:1:spi- B4:1:der A4:1:with G4:1:a F4:2:job",
      "r:2 E4:1:and F4:1:a G4:1:su- B4:1:do- E5:2:ku",
      "r:1 D5:1:that C5:3:talks B4:3:back",
      "E5:1 G5:1 F5:1 E5:1 D5:1 B4:1 A4:1 G4:1",
      "F4:1 A4:1 C5:1 E5:1 D5:1 B4:1 A4:1 F4:1",
      "E4:8",
    ],
    harmony: ["Em", "C", "B", "Em", "B", "Em"],
    remark: { bar: 3, text: "nobody asked for this one" },
  },
  {
    key: "coda",
    mark: "Coda",
    bars: [
      "r:1 D4:2:Have E4:1:a G4:2:prob- E4:2:lem",
      "r:1 D4:1:that G4:3:needs A4:1:an B4:2:own-",
      "A4:4:er, r:1 B4:1:not C5:1:a B4:1:com-",
      "D5:3:mit- D5:5:tee?",
      "r:8",
      "r:8",
    ],
    harmony: ["G", "Em", "Am", "D", "", ""],
    remark: { bar: 4, text: "your turn" },
  },
];
