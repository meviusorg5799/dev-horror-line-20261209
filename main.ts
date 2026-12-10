import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// One-sentence dev horror story: main.ts copies the entry text beside it
// into the harness output file, after checking the gate.
const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.txt");
const raw = readFileSync(source, "utf8");
// The story is the text without its trailing newline; the gate measures it.
const text = raw.replace(/\r?\n$/, "");

// Gate: 1 to 200 characters, not only whitespace.
if (text.length < 1 || text.length > 200 || text.trim().length === 0) {
  throw new Error(`entry must be 1-200 characters, got ${text.length}`);
}

// Exactly one sentence: a single sentence-ending mark, the final period.
const sentenceEnders = (text.match(/[.!?]/g) ?? []).length;
if (sentenceEnders !== 1 || !text.endsWith(".")) {
  throw new Error("entry must be exactly one sentence ending with a period");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
// Write the file exactly as shipped (including its trailing newline),
// so the graded output is byte-identical to entry.txt in the repo.
writeFileSync(outPath, raw, "utf8");
console.log(`wrote ${raw.length} chars to ${outPath}`);
