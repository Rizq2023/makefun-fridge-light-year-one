// The fridge light speaks once, at 3 a.m., and it has receipts:
// an anniversary wedding cake being eaten in the open door, the
// whispered excuse, and the wife who will take the blame at
// breakfast for the bite taken out of year one.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const line =
  "At 3 a.m. I lit you eating the anniversary wedding cake as you whispered 'checking we're still sweet'; at breakfast you'll blame your wife for year one's bite.";

// The brief's hard gate: one line, 160 characters or fewer.
if (line.length < 1 || line.length > 160) {
  throw new Error(`line is ${line.length} characters, outside 1..160`);
}
if (/[\r\n]/.test(line) || / {2,}/.test(line) || line !== line.trim()) {
  throw new Error("line must be a single tidy line with single spacing");
}

// Every element the organiser asked for has to be on the page:
// the hour, the light's own voice, the specific leftover, the
// excuse whispered in the moment, and the breakfast blame.
const required: Array<[string, RegExp]> = [
  ["the 3 a.m. hour", /^At 3 a\.m\. /],
  ["the fridge light speaking", / I lit you eating /],
  ["the named leftover", /anniversary wedding cake/],
  ["the excuse in the moment", /whispered 'checking we're still sweet'/],
  ["who gets blamed at breakfast", /at breakfast you'll blame your wife/],
  ["the turn on the last clause", /year one's bite\.$/],
];
for (const [what, pattern] of required) {
  if (!pattern.test(line)) {
    throw new Error(`line is missing ${what}`);
  }
}

// Whitespace is part of the gate too: a leading tab or a doubled
// space would still print, but it would look broken on the page
// the judges read, so reject anything that is not already clean.
const normalised = line.replace(/\s+/g, " ").trim();
if (normalised !== line) {
  throw new Error("line carries stray whitespace that must be cleaned");
}
if (/\t/.test(line) || /[^\x20-\x7E]/.test(line)) {
  throw new Error("line must be plain printable ASCII, no tabs");
}

// One spoken line, not a paragraph: the only full stops allowed
// are the ones inside "3 a.m." and the final one that lands it.
const fullStops = (line.match(/\./g) ?? []).length;
if (fullStops !== 3 || !line.endsWith("bite.")) {
  throw new Error("line must end on the bite, with no extra sentences");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line + "\n", "utf8");

// Read it back: what the judges see must be exactly this line,
// still inside the character gate once it is on disk.
const raw = readFileSync("/output/entry.txt", "utf8");
const written = raw.trim();
if (written !== line || raw !== line + "\n") {
  throw new Error("entry.txt does not match the line that was written");
}
if ([...written].length > 160 || Buffer.byteLength(written, "utf8") > 160) {
  throw new Error("written entry is over the 160 character gate");
}
console.log(written);
