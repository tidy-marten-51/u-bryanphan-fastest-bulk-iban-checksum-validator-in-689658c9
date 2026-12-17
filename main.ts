// Bulk IBAN checksum validator: one pass over the input bytes.
//
// Each line: spaces are skipped and a-z upper-cased as bytes arrive.
// The first two non-space characters must be ASCII letters (the CC),
// the next two digits, the rest alphanumeric, 15..34 characters in
// all. Validity is ISO 13616 mod-97: the first four characters move
// to the end and letters become 10..35. Streaming that order is
// awkward, so the body (characters from the fifth on) accumulates its
// remainder as it streams, the head (CC + check digits, always six
// decimal digits once expanded) is kept as a plain number, and the
// line ends with (bodyRem * 10^6 + head) % 97 === 1. The running
// remainder is reduced mod 97 only once it passes 10^7, so the inner
// loop is a multiply-add per character with no division on most
// bytes and no BigInt anywhere. Answers are written byte by byte
// into one preallocated buffer: "<CC> VALID" / "<CC> INVALID", with
// XX when either of the first two characters is not an ASCII letter.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'));
const buf = readFileSync(inDir + '/' + name);

// Worst case every input byte is a newline: 11 answer bytes per byte.
const out = Buffer.allocUnsafe(buf.length * 11 + 16);
let o = 0;

// Per-line state, reset at every newline.
let count = 0; // non-space characters seen on this line
let c0 = 0; // first character if an ASCII letter (upper-cased), else 0
let c1 = 0; // second character likewise
let bad = false; // pattern violation anywhere on the line
let head = 0; // expanded first four characters as a number
let rem = 0; // running mod-97 remainder of the body characters

function finishLine() {
  const valid =
    !bad &&
    count >= 15 &&
    count <= 34 &&
    (rem * 1000000 + head) % 97 === 1;
  // CC is the two letters only when both are ASCII letters; a line
  // with just one leading letter answers XX, not X<letter>.
  const both = c0 !== 0 && c1 !== 0;
  out[o++] = both ? c0 : 88; // 'X'
  out[o++] = both ? c1 : 88;
  out[o++] = 32; // space
  if (valid) {
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  } else {
    out[o++] = 73; // I
    out[o++] = 78; // N
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  }
  out[o++] = 10; // newline
  count = 0;
  c0 = 0;
  c1 = 0;
  bad = false;
  head = 0;
  rem = 0;
}

for (let i = 0; i < buf.length; i++) {
  let b = buf[i];
  if (b === 10) {
    finishLine();
    continue;
  }
  if (b === 32) continue; // spaces are stripped
  if (b >= 97 && b <= 122) b -= 32; // upper-case a-z
  const pos = count++;
  if (b >= 65 && b <= 90) {
    // ASCII letter, value 10..35 when expanded.
    if (pos === 0) c0 = b;
    else if (pos === 1) c1 = b;
    else if (pos < 4) bad = true; // letter among the check digits
    if (pos < 2) head = head * 100 + (b - 55);
    else if (pos >= 4) {
      rem = rem * 100 + (b - 55);
      if (rem > 10000000) rem %= 97;
    }
  } else if (b >= 48 && b <= 57) {
    // Digit.
    if (pos < 2) bad = true; // digit where a CC letter belongs
    else if (pos < 4) head = head * 10 + (b - 48);
    else {
      rem = rem * 10 + (b - 48);
      if (rem > 10000000) rem %= 97;
    }
  } else {
    // Punctuation or a byte of a non-ASCII character: never matches
    // the pattern. Continuation bytes of a UTF-8 sequence do not
    // start a new character, so they must not advance the position.
    bad = true;
    if (b >= 128 && b < 192) count--;
  }
}
// The last line ends with LF per the brief; if it somehow does not,
// a pending partial line still gets its answer.
if (buf.length > 0 && buf[buf.length - 1] !== 10) finishLine();

writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out.subarray(0, o));
