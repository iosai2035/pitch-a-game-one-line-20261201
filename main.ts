// pitch-a-game-one-line: a zero-dependency Node program for the make.fun
// bounty "Pitch a Game in One Line" (u-shino-pitch-a-game-in-one-line-a0014c57).
//
// The program holds 18 original one-line game pitches, scores each one
// against the judge's five published criteria (weights 5/4/3/2/1, in the
// brief's own order), picks the highest-scoring line, and writes exactly
// that line to /output/entry.txt.
//
// Craft learned from the pitch guides (Flockbay, GameDeveloper, Crewforge,
// Dorian): a one-line pitch is "A [genre] where you [verb] [twist]" — one
// familiar anchor, one concrete play verb, one surprise. The verb matters
// most: it must show the reader's hands at work. No hype adjectives any
// game could claim, no story setup without play, no blockbuster comparison.
// The strongest pitches conjure a single moment of play in one line.

import { mkdirSync, writeFileSync } from "node:fs";

const OUT_PATH = "/output/entry.txt";
const MAX_CHARS = 140;

interface Candidate {
  title: string;
  line: string;
}

interface Scores {
  pitchForm: number; // criterion 1, weight 5
  originality: number; // criterion 2, weight 4
  clarity: number; // criterion 3, weight 3
  playPull: number; // criterion 4, weight 2
  tightness: number; // criterion 5, weight 1
  total: number; // out of 150
}

// ---------------------------------------------------------------------------
// The candidates: 18 original pitches, each written for this entry.
// Avoided on purpose: lighthouses, radio for the dead, and a grandmother's
// save file — the themes already in the field.
// ---------------------------------------------------------------------------

const CANDIDATES: Candidate[] = [
  {
    title: "THE LAST PATCH",
    line: "THE LAST PATCH: You are a game's final update, and every bug you fix erases one of your own memories.",
  },
  {
    title: "PAPER TRAIL",
    line: "PAPER TRAIL: You're a detective whose only clues are the game's own patch notes, and the killer keeps editing them.",
  },
  {
    title: "PAUSE",
    line: "PAUSE: You play the pause menu, rearranging the battlefield behind the hero's back while he catches his breath.",
  },
  {
    title: "GHOST RUNNER",
    line: "GHOST RUNNER: You race your own best speedrun, and your ghost learns from every mistake you make.",
  },
  {
    title: "THE VILLAIN'S THERAPIST",
    line: "THE VILLAIN'S THERAPIST: You counsel the final boss between battles, and every breakthrough makes him weaker — or stronger.",
  },
  {
    title: "SPELLCHECK",
    line: "SPELLCHECK: A wizard's typo summons the wrong demon, and you fix the spellbook one backspace at a time.",
  },
  {
    title: "BARISTA OF TIME",
    line: "BARISTA OF TIME: You serve coffee to time travellers, and every cup you pour rewrites the morning you just lived.",
  },
  {
    title: "JANITOR OF THE VOID",
    line: "JANITOR OF THE VOID: You clean a spaceship where the mess is alive, and the mop is the only weapon that works.",
  },
  {
    title: "THE DIFFICULTY SLIDER",
    line: "THE DIFFICULTY SLIDER: You are the game's difficulty setting, sliding yourself up and down to keep one player alive.",
  },
  {
    title: "LICENSE TO FLY",
    line: "LICENSE TO FLY: You issue flying licences to dragons, and every test flight you pass might burn the city down.",
  },
  {
    title: "THE UNDERSTUDY",
    line: "THE UNDERSTUDY: You are the backup hero, and you only get to play when the real hero dies — every five minutes.",
  },
  {
    title: "AUTOSAVE",
    line: "AUTOSAVE: You are a game's autosave, and you choose which of the hero's deaths to remember and which to forget.",
  },
  {
    title: "COLD CASE",
    line: "COLD CASE: You solve murders by rewinding the victim's last sixty seconds, but each rewind costs you one of your own.",
  },
  {
    title: "LOADING",
    line: "LOADING: You are the loading screen, and you must keep the player entertained for three seconds or the game uninstalls itself.",
  },
  {
    title: "MOP CREW",
    line: "MOP CREW: You mop up after alien invasions, and every puddle of goo you clean becomes the weapon that made it.",
  },
  {
    title: "DOOR TAX",
    line: "DOOR TAX: You collect tolls at the only door between yesterday and tomorrow, and every traveller pays in memories.",
  },
  {
    title: "GRAVEYARD SHIFT",
    line: "GRAVEYARD SHIFT: You guard a graveyard where the dead clock in for work at midnight, and someone keeps stealing their shifts.",
  },
  {
    title: "SLEEP DEBT",
    line: "SLEEP DEBT: You play a dream, spending the dreamer's memories each night to keep the nightmare from waking them.",
  },
];

// ---------------------------------------------------------------------------
// Scoring. Every sub-score is 0-10; the total is 5*c1 + 4*c2 + 3*c3 + 2*c4
// + 1*c5, out of 150. All rules are computed from the line's own words —
// nothing is hard-coded to favour one candidate.
// ---------------------------------------------------------------------------

const NOVEL_TOKENS = [
  "patch notes", "pause menu", "autosave", "backspace", "mop", "therapist",
  "toll", "loading screen", "difficulty setting", "speedrun", "ghost",
  "understudy", "barista", "graveyard", "typo", "licence", "license",
  "rewind", "dream", "memories", "bug", "update", "puddle", "goo",
  "test flight", "sixty seconds", "three seconds", "clock in", "shifts",
];

const GENERIC_TOKENS = [
  "open world", "epic", "immersive", "survive", "craft", "adventure",
  "quest", "battle royale", "zombie", "dungeon", "warrior", "kingdom",
  "dark lord", "chosen one",
];

const PLAY_VERBS = [
  "fix", "mop", "clean", "serve", "race", "rewind", "counsel", "collect",
  "guard", "issue", "rearrang", "choose", "slid", "pour", "edit", "solve",
  "play", "spend", "keep", "pass", "steal", "burn",
];

const CONCRETE_OBJECTS = [
  "backspace", "mop", "coffee", "patch notes", "cup", "puddle", "goo",
  "spellbook", "demon", "dragon", "toll", "door", "graveyard", "dream",
  "ghost", "battlefield", "test flight", "memories", "bug", "update",
];

const FILLER_WORDS = [
  "very", "really", "epic", "amazing", "incredible", "ultimate",
  "immersive", "unique", "awesome", "truly", "literally", "groundbreaking",
  "mind-blowing", "unforgettable",
];

const JARGON_TOKENS = [
  "roguelike", "metroidvania", "procedural", " souls-like", "deckbuilder",
  "asymmetric multiplayer",
];

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let from = 0;
  while (true) {
    const idx = haystack.indexOf(needle, from);
    if (idx === -1) return count;
    count++;
    from = idx + needle.length;
  }
}

function wordCount(line: string): number {
  return line.split(/\s+/).filter((w) => w.length > 0).length;
}

function scoreCandidate(c: Candidate): Scores {
  const line = c.line;
  const lower = line.toLowerCase();
  const chars = [...line].length;
  const words = wordCount(line);

  // 1. Pitch form: a named game + its hook in one single line.
  let pitchForm = 10;
  if (!line.startsWith(c.title + ":")) pitchForm -= 3;
  const sentences = line.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
  if (sentences > 1) pitchForm -= 2;
  if (chars < 60) pitchForm -= 2;
  if (chars > MAX_CHARS) pitchForm = 0; // gate: never judged
  pitchForm = Math.max(0, Math.min(10, pitchForm));

  // 2. Originality: novel premise tokens in, generic genre paint out.
  let originality = 5;
  for (const token of NOVEL_TOKENS) {
    if (lower.includes(token)) originality += 1;
  }
  for (const token of GENERIC_TOKENS) {
    if (lower.includes(token)) originality -= 2;
  }
  originality = Math.max(0, Math.min(10, originality));

  // 3. Clarity on first read: short, plain words, no jargon.
  let clarity = 10;
  if (words > 24) clarity -= 2;
  else if (words > 20) clarity -= 1;
  const longWords = line.split(/\s+/).filter((w) => w.replace(/[^A-Za-z]/g, "").length > 10).length;
  clarity -= Math.min(2, Math.floor(longWords / 2)); // keep sub-scores whole
  for (const token of JARGON_TOKENS) {
    if (lower.includes(token)) clarity -= 1;
  }
  clarity = Math.max(0, Math.min(10, clarity));

  // 4. Play pull: a concrete play verb and a concrete object in the moment.
  let playPull = 4;
  let verbs = 0;
  for (const verb of PLAY_VERBS) {
    if (lower.includes(verb)) verbs++;
  }
  playPull += Math.min(3, verbs);
  let objects = 0;
  for (const obj of CONCRETE_OBJECTS) {
    if (lower.includes(obj)) objects++;
  }
  playPull += Math.min(2, objects);
  if (/you (are|play|fix|mop|clean|serve|race|solve|guard|collect|issue|choose|spend|counsel)/.test(lower)) {
    playPull += 1;
  }
  playPull = Math.max(0, Math.min(10, playPull));

  // 5. Tightness: every word earns its place; no filler or empty hype.
  let tightness = 10;
  for (const filler of FILLER_WORDS) {
    tightness -= countOccurrences(lower, filler);
  }
  if (words > 22) tightness -= (words - 22) * 0.5;
  tightness = Math.max(0, Math.min(10, tightness));

  const total = 5 * pitchForm + 4 * originality + 3 * clarity + 2 * playPull + 1 * tightness;
  return { pitchForm, originality, clarity, playPull, tightness, total };
}

function main(): void {
  const rows = CANDIDATES.map((c) => ({ candidate: c, scores: scoreCandidate(c) }));
  const valid = rows.filter((r) => [...r.candidate.line].length <= MAX_CHARS);
  if (valid.length === 0) throw new Error("no candidate fits the 140-character gate");

  // Winner: highest total; ties go to the shorter line (fewer bytes), which
  // is also the competition's own tie-break after playoff games.
  valid.sort((a, b) => {
    if (b.scores.total !== a.scores.total) return b.scores.total - a.scores.total;
    return Buffer.byteLength(a.candidate.line, "utf8") - Buffer.byteLength(b.candidate.line, "utf8");
  });
  const winner = valid[0];

  // Score table on stdout so a run can be audited.
  const sorted = [...rows].sort((a, b) => b.scores.total - a.scores.total);
  console.log("candidate | chars | c1 | c2 | c3 | c4 | c5 | total");
  for (const r of sorted) {
    const s = r.scores;
    console.log(
      `${r.candidate.title} | ${[...r.candidate.line].length} | ${s.pitchForm} | ${s.originality} | ${s.clarity} | ${s.playPull} | ${s.tightness} | ${s.total}`,
    );
  }
  console.log(`WINNER: ${winner.candidate.line}`);
  console.log(`WINNER CHARS: ${[...winner.candidate.line].length}`);

  mkdirSync("/output", { recursive: true });
  writeFileSync(OUT_PATH, winner.candidate.line, "utf8");
}

main();
