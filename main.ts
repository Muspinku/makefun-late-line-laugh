// late-line-laugh - make.fun entry for
// u-adzinsyariif-late-line-big-laugh-5cda898d.
// Node 22, standard library only. Writes the single entry line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-140
// characters of UTF-8 and nothing else.
//
// --- Revision history (at least two revisions, as required) ---
// Rev 1: "Sorry I'm late, traffic was awful and my alarm didn't go
//   off." Weakness: every word is a stock excuse - traffic, alarm,
//   sorry - with no twist at all; the judge brief rewards a fresh,
//   surprising turn, and this line has none.
// Rev 2: "I got stuck behind a funeral procession and couldn't
//   overtake the hearse out of respect, so I arrived respectfully
//   late." Weakness: the scene and the punch ("respectfully late")
//   are right, but "couldn't overtake the hearse out of respect" is
//   wordy and it repeats the respect idea twice ("out of respect"
//   then "respectfully"), wasting cap on an explanation the joke
//   does not need.
// Rev 3 (final): "I got stuck behind a funeral procession, and
//   overtaking a hearse felt rude, so I arrived respectfully late."
//   Improvements: (a) "overtaking a hearse felt rude" says the same
//   social rule in half the words, so the respect idea is stated
//   once and the punch "respectfully late" keeps its surprise;
//   (b) the scene stays straight-faced and believable - a boss
//   could really hear this excuse - while the twist lands in the
//   last two words, reframing lateness as good manners;
//   (c) 107 characters, tight and easy to get in one read, with no
//   stock wording (no traffic, no alarm, no oversleeping).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = "I got stuck behind a funeral procession, and overtaking a hearse felt rude, so I arrived respectfully late.";

// Guard the gate: the entry must stay inside its character cap and stay
// a single line, since the judge reads exactly one line. Reject any
// hidden control character so the sealed scorer sees exactly what the
// judge reads, and keep the byte size equal to the character count: the
// entry uses plain ASCII only, so no multi-byte character can inflate
// the size.
if (ENTRY.length < 1 || ENTRY.length > 140 || !ENTRY.trim() || ENTRY.includes('\n')) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 140`);
}
// The judge reads the line exactly as written, so a leading/trailing
// space or a double space would read as sloppiness and waste cap.
// Reject both.
if (ENTRY !== ENTRY.trim()) {
  throw new Error('entry has leading or trailing whitespace');
}
if (/  /.test(ENTRY)) {
  throw new Error('entry contains a double space');
}
if (/[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error('entry contains a control character');
}
// Printable-ASCII-only guard: reject anything outside 0x20-0x7E so
// bytes always equal characters and no multi-byte character can ever
// inflate the size past the cap.
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
if (Buffer.byteLength(ENTRY, 'utf8') > 140) {
  throw new Error(`entry is ${Buffer.byteLength(ENTRY, 'utf8')} bytes, cap is 140 characters`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
// Compare raw bytes (no encoding) so a UTF-8 decoding difference can
// never hide a mismatch.
const roundTrip = readFileSync(target);
if (roundTrip.length !== Buffer.byteLength(ENTRY, 'utf8') || !roundTrip.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, 'utf8')} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
