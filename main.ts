/**
 * One Funny Line — make.fun bounty entry.
 *
 * Writes exactly one funny line to $MAKEFUN_OUTPUT_DIR/entry.txt
 * (the grader sets MAKEFUN_OUTPUT_DIR=/output; /output is the fallback).
 *
 * Node 22, standard library only. Deterministic, no network, no input:
 * the entry text is a constant below, guarded by the bounty's 1–200
 * character length gate and verified by reading the file back after
 * writing. The program never chmods, removes or renames the output
 * directory itself — it only creates/writes the entry file inside it
 * (mode 0644) — and always exits 0 on success.
 */
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "The Wi-Fi died for ten minutes, and my family made eye contact for the first time in years — we agreed never to speak of it again.";

// The grader passes the output directory in MAKEFUN_OUTPUT_DIR.
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

// Length gate: the bounty allows exactly one line of 1–200 characters,
// and the line must not be only whitespace.
const MIN_LENGTH = 1;
const MAX_LENGTH = 200;
if (ENTRY.length < MIN_LENGTH || ENTRY.length > MAX_LENGTH) {
  throw new Error(
    `Entry must be ${MIN_LENGTH}-${MAX_LENGTH} characters, got ${ENTRY.length}: ${JSON.stringify(ENTRY)}`,
  );
}
if (ENTRY.trim().length === 0) {
  throw new Error("Entry must not be only whitespace");
}
if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
  throw new Error("Entry must be a single line");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, ENTRY, { encoding: "utf8", mode: 0o644 });
// The write mode above is masked by the process umask, so set the file
// mode explicitly. This chmods only the file we just created — never the
// output directory itself, which the grader forbids touching.
chmodSync(OUTPUT_FILE, 0o644);

const readBack = readFileSync(OUTPUT_FILE, "utf8");
if (readBack !== ENTRY) {
  throw new Error(
    `Read-back mismatch: expected ${JSON.stringify(ENTRY)}, got ${JSON.stringify(readBack)}`,
  );
}
if (readBack.length !== ENTRY.length) {
  throw new Error(
    `Read-back length mismatch: expected ${ENTRY.length}, got ${readBack.length}`,
  );
}

console.log(`Wrote ${ENTRY.length} characters to ${OUTPUT_FILE}`);
