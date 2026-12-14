// Fastest Top-10 Word Frequency Sprint in Node
// Input: lowercase ASCII words (a-z) separated by whitespace.
// Output: top 10 lines "<word> <count>", count desc, then word asc.
// Supports: stdin->stdout, `node main.mjs in out`, and /input/*.in -> /output/*.out.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';

function solve(buf) {
  const n = buf.length;
  let cap = 1 << 15;
  let mask = cap - 1;
  let hashes = new Uint32Array(cap);
  let starts = new Int32Array(cap);
  let lens = new Int32Array(cap);
  let counts = new Int32Array(cap);
  let used = 0;

  function grow() {
    const oHashes = hashes, oStarts = starts, oLens = lens, oCounts = counts;
    cap <<= 1; mask = cap - 1;
    hashes = new Uint32Array(cap);
    starts = new Int32Array(cap);
    lens = new Int32Array(cap);
    counts = new Int32Array(cap);
    for (let i = 0; i < oCounts.length; i++) {
      const c = oCounts[i];
      if (c === 0) continue;
      const h = oHashes[i];
      let j = h & mask;
      while (counts[j] !== 0) j = (j + 1) & mask;
      hashes[j] = h; starts[j] = oStarts[i]; lens[j] = oLens[i]; counts[j] = c;
    }
  }

  let wordStart = -1;
  let h = 2166136261;

  for (let i = 0; i <= n; i++) {
    const c = i < n ? buf[i] : 32;
    if (c >= 97 && c <= 122) {
      if (wordStart < 0) { wordStart = i; h = 2166136261; }
      h = Math.imul(h ^ c, 16777619);
      continue;
    }
    if (wordStart < 0) continue;
    const len = i - wordStart;
    const hash = (h ^ len) >>> 0;
    let j = hash & mask;
    for (;;) {
      const cnt = counts[j];
      if (cnt === 0) {
        hashes[j] = hash; starts[j] = wordStart; lens[j] = len; counts[j] = 1;
        if (++used > (cap * 0.7 | 0)) grow();
        break;
      }
      if (hashes[j] === hash && lens[j] === len) {
        const s = starts[j];
        let k = 0;
        while (k < len && buf[s + k] === buf[wordStart + k]) k++;
        if (k === len) { counts[j] = cnt + 1; break; }
      }
      j = (j + 1) & mask;
    }
    wordStart = -1;
  }

  if (used === 0) return '';

  // Collect distinct entries.
  const eStart = new Int32Array(used);
  const eLen = new Int32Array(used);
  const eCount = new Int32Array(used);
  let m = 0;
  for (let i = 0; i < cap; i++) {
    if (counts[i] !== 0) { eStart[m] = starts[i]; eLen[m] = lens[i]; eCount[m] = counts[i]; m++; }
  }

  const cmpWord = (a, b) => {
    const sa = eStart[a], sb = eStart[b];
    const la = eLen[a], lb = eLen[b];
    const lim = la < lb ? la : lb;
    for (let k = 0; k < lim; k++) {
      const d = buf[sa + k] - buf[sb + k];
      if (d !== 0) return d;
    }
    return la - lb;
  };
  const cmpFull = (a, b) => (eCount[b] - eCount[a]) || cmpWord(a, b);

  let top;
  if (used <= 10) {
    top = Array.from({ length: used }, (_, i) => i).sort(cmpFull);
  } else {
    // Threshold = 10th largest count (quickselect on a copy of counts).
    const cs = Int32Array.from(eCount);
    let lo = 0, hi = cs.length - 1;
    const target = 9;
    while (lo < hi) {
      const pivot = cs[(lo + hi) >> 1];
      let i = lo, j = hi;
      while (i <= j) {
        while (cs[i] > pivot) i++;
        while (cs[j] < pivot) j--;
        if (i <= j) { const t = cs[i]; cs[i] = cs[j]; cs[j] = t; i++; j--; }
      }
      if (target <= j) hi = j;
      else if (target >= i) lo = i;
      else break;
    }
    const threshold = cs[target];
    const above = [];
    const equal = [];
    for (let i = 0; i < used; i++) {
      if (eCount[i] > threshold) above.push(i);
      else if (eCount[i] === threshold) equal.push(i);
    }
    above.sort(cmpFull);
    equal.sort(cmpWord);
    top = above.concat(equal.slice(0, 10 - above.length));
  }

  let out = '';
  for (const i of top) {
    out += buf.toString('ascii', eStart[i], eStart[i] + eLen[i]) + ' ' + eCount[i] + '\n';
  }
  return out;
}

const argIn = process.argv[2];
const argOut = process.argv[3];
if (argIn) {
  const out = solve(readFileSync(argIn));
  if (argOut) writeFileSync(argOut, out);
  else process.stdout.write(out);
} else {
  let files = null;
  try {
    if (existsSync('/input')) {
      const found = readdirSync('/input').filter((f) => f.endsWith('.in'));
      if (found.length) files = found;
    }
  } catch { /* fall through to stdin */ }
  if (files) {
    mkdirSync('/output', { recursive: true });
    for (const f of files) {
      writeFileSync('/output/' + f.slice(0, -3) + '.out', solve(readFileSync('/input/' + f)));
    }
  } else {
    process.stdout.write(solve(readFileSync(0)));
  }
}
