// One-Line Tech Roast — make.fun entry
// (competition u-hamsyh-one-line-tech-roast-9db19b54).
//
// The whole entry is a single roast line. This program does one job:
// check the line against the gate (UTF-8, 1–160 characters, one line,
// nothing but the line) and write it to <OUTPUT_DIR>/entry.txt.
//
// The roast targets the CAPTCHA checkbox — the one place on the internet
// where a human has to prove they are not a machine. The setup makes the
// reader expect the usual story (a human breezing past a robot check);
// the snap is that the human is the one who fails, and the machine next
// door sails through on its first attempt. Specific, short, and the laugh
// lands on the last three words.
//
// No dependencies, no network, no reads outside this file. The grader
// runs it on Node 22, which executes TypeScript directly.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line. 83 characters, one line, plain UTF-8.
const ROAST =
  "I failed the 'I'm not a robot' test — the robot next to me passed on its first try.";

// The sandbox the grader uses provides /output. A local run may point
// OUTPUT_DIR somewhere scratch instead, so the same code verifies the
// same way in both places.
const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "/output";
const MAX_CHARS = 160;

/**
 * Check the line the way the gate will: it must be real text, short
 * enough to read in one breath, exactly one line, with no padding
 * whitespace and no character that cannot survive a UTF-8 round trip.
 * Anything off fails loudly here, so a bad line can never be written.
 */
function validateLine(line: string): void {
  const chars = [...line];
  if (line.trim() === "") {
    throw new Error("roast line must not be blank");
  }
  if (chars.length > MAX_CHARS) {
    throw new Error(
      `roast line must be at most ${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("roast line must be a single line");
  }
  if (line.trim() !== line) {
    throw new Error("roast line must not start or end with whitespace");
  }
  if (Buffer.from(line, "utf8").toString("utf8") !== line) {
    throw new Error("roast line is not clean UTF-8 text");
  }
}

/**
 * Write the checked line to entry.txt, then read the file back and
 * compare it character for character. A mismatch means the write did
 * not land as intended, and the run must fail rather than ship a
 * different line than the one that was validated.
 */
function writeEntry(line: string): void {
  validateLine(line);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const target = join(OUTPUT_DIR, "entry.txt");
  writeFileSync(target, line, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== line) {
    throw new Error(
      `entry.txt came back different from the roast line (${back.length} chars vs ${line.length})`,
    );
  }
  console.log(`wrote ${[...line].length}-character roast to ${target}`);
}

try {
  writeEntry(ROAST);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`error: could not write the entry: ${message}`);
  process.exit(1);
}
