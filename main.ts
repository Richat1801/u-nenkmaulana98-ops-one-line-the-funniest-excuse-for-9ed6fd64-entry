// One Line: The Funniest Excuse for Being Late
// Deterministic, stdlib-only. A bank of original one-liners is scored
// against the published judge criteria and the winner is written out.
// Criteria order: (1) a real excuse for lateness, single line;
// (2) instant punchline; (3) specific + absurd concrete detail;
// (4) surprising + deadpan, no winking; (5) shorter + cleaner.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BANK: string[] = [
  "Sorry I'm late, my goldfish got a restraining order, so I moved his bowl upstairs one spoonful at a time.",
  "I was late because the elevator stopped at every floor to let my reflection get out first, one floor at a time.",
  "My neighbour's Roomba followed me to the bus stop demanding I return the sock it had been raising as its own.",
  "I had to wait while my fridge finished telling the milk it was adopted; it was not a short conversation.",
  "A goose in the car park had my house keys in its beak and would only negotiate in bread, which I had to buy first.",
  "Sorry, I got stuck behind a man teaching his parrot to parallel park, and the parrot kept failing the theory test.",
  "My umbrella opened indoors and legally I had to wait seven years; I negotiated it down to twenty minutes.",
  "I was held up by a toddler at the crossing who inspected my shoes, found them guilty, and sentenced me to hop.",
  "The lift smelled like soup, so I took the stairs, met a man carrying soup down, and had to let him win.",
  "I left on time, but my left shoe kept squeaking in Morse code and I stopped to hear the whole confession.",
  "A pigeon sat on my car mirror and refused to move until I apologised for something my grandfather did in 1962.",
  "My dentist texted 'we need to talk' and I sat in the car park rehearsing apologies to a man who owns drills.",
];

// Concrete, picture-able nouns: specificity the judge can see in 2 seconds.
const CONCRETE = [
  "goldfish", "bowl", "spoonful", "elevator", "reflection", "roomba",
  "sock", "fridge", "milk", "goose", "beak", "bread", "parrot",
  "umbrella", "toddler", "shoes", "soup", "stairs", "morse", "pigeon",
  "mirror", "dentist", "drills", "keys", "bus stop", "car park",
];

// Absurd-but-deadpan turns: a mundane object doing something official,
// legal, or emotionally serious. These are the punchline carriers.
const ABSURD = [
  "restraining order", "filed", "negotiate", "legally", "sentenced",
  "guilty", "adopted", "raising as its own", "theory test",
  "confession", "apologised", "rehearsing apologies", "inspected",
  "demanding", "refused to move", "negotiated it down",
];

// Generic excuses and winking markers the brief punishes.
const GENERIC = ["traffic", "alarm", "overslept", "dog ate", "lol", "haha", "!"];

function score(line: string): number {
  const lower = line.toLowerCase();
  let s = 0;

  // (1) Must read as an excuse for lateness.
  if (/^(sorry|i was late|i had to|i left on time|i got stuck|i was held up)/.test(lower)) s += 6;
  if (lower.includes("late")) s += 4;

  // (2)+(3) Concrete detail and absurd turn, capped so stuffing can't win.
  s += Math.min(12, CONCRETE.filter((w) => lower.includes(w)).length * 3);
  s += Math.min(16, ABSURD.filter((w) => lower.includes(w)).length * 4);

  // A precise number or measure reads as specificity, not vagueness.
  if (/\d/.test(line)) s += 2;
  // Punchline-last: a measured, ridiculous method as the final clause
  // lands in two seconds and needs no explanation after it.
  if (/\bone \w+ at a time\.$/.test(lower)) s += 5;
  else if (/\bone\b.*\bat a time\b/.test(lower)) s += 3;
  // A causal "so I ..." tail shows the speaker quietly obeying the
  // absurd premise instead of arguing with it: pure deadpan.
  if (/,\sso i (moved|had|took|waited|sat)\b/.test(lower)) s += 3;

  // (4) Deadpan: flat statement, no exclamation, no explaining tail.
  if (!line.includes("!")) s += 3;
  if (!/because|so basically|long story/.test(lower)) s += 2;

  // (5) Length: sweet spot 90-140 chars; penalise sprawl and stubs.
  const n = [...line].length;
  if (n >= 90 && n <= 140) s += 8;
  else if (n > 140) s -= (n - 140) / 4;
  else s -= (90 - n) / 6;

  for (const g of GENERIC) if (lower.includes(g)) s -= 8;
  return s;
}

const ranked = BANK
  .map((line, i) => ({ line, i, s: score(line) }))
  .sort((a, b) => b.s - a.s || a.i - b.i);

const winner = ranked[0].line;
if ([...winner].length < 1 || [...winner].length > 200 || winner.includes("\n")) {
  throw new Error("winner violates the 1-200 character single-line gate");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner + "\n", "utf8");
