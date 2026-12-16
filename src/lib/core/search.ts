// @ts-nocheck
// Blender-style fuzzy menu search: word-prefix matches, word-initial matches
// ("ss" -> Shade Smooth), Damerau-Levenshtein typo tolerance ("cylnder" ->
// Add Cylinder), recent picks first for one-character queries. No substring
// fallback: "zzzz" returns nothing.

const SEPARATOR = new Set([" ", "-", "_", "/", "\u25b8"]);
const ARROW = "\u25b8";
const UNUSED = -1;

function codePoints(s) {
  return Array.from(s);
}

export function extractNormalizedWords(str) {
  const lower = str.toLowerCase();
  const words = [];
  const groups = [];
  let group = 0;
  let current = "";
  for (const ch of lower) {
    if (SEPARATOR.has(ch)) {
      if (current) {
        words.push(current);
        groups.push(group);
        current = "";
      }
      if (ch === ARROW) group++;
    } else {
      current += ch;
    }
  }
  if (current) {
    words.push(current);
    groups.push(group);
  }
  return { words, groups };
}

export function damerauLevenshtein(aStr, bStr) {
  const a = codePoints(aStr);
  const b = codePoints(bStr);
  const la = a.length;
  const lb = b.length;
  let v0 = new Array(lb + 1).fill(0);
  let v1 = new Array(lb + 1).fill(0);
  let v2 = new Array(lb + 1).fill(0);
  for (let i = 0; i <= lb; i++) v1[i] = i;
  let prevA = 0;
  for (let i = 0; i < la; i++) {
    v2[0] = i + 1;
    let prevB = 0;
    const ca = a[i];
    for (let j = 0; j < lb; j++) {
      const cb = b[j];
      let cost = Math.min(v1[j + 1] + 1, v2[j] + 1, v1[j] + (ca !== cb ? 1 : 0));
      if (i > 0 && j > 0 && ca === prevB && prevA === cb) {
        cost = Math.min(cost, v0[j - 1] + 1);
      }
      v2[j + 1] = cost;
      prevB = cb;
    }
    [v0, v1, v2] = [v1, v2, v0];
    prevA = ca;
  }
  return v1[lb];
}

export function getFuzzyMatchErrors(query, full) {
  if (full.includes(query)) return 0;
  const q = codePoints(query);
  const f = codePoints(full);
  const querySize = q.length;
  const fullSize = f.length;
  if (querySize === 1) return -1;
  const maxErrors = Math.floor(querySize / 8) + 1;
  if (querySize - fullSize > maxErrors) return -1;

  const windowSize = Math.min(querySize + maxErrors, fullSize);
  const extraChars = Math.max(windowSize - querySize, 0);
  const maxAcceptable = maxErrors + extraChars;
  let begin = 0;
  while (true) {
    const window = f.slice(begin, begin + windowSize).join("");
    let distance = 0;
    const first = f[begin];
    if (first === q[0] || first === q[1]) {
      distance = damerauLevenshtein(query, window);
      if (distance <= maxAcceptable) return distance;
    }
    if (begin + windowSize >= fullSize) return -1;
    const offset = Math.max(1, Math.floor(distance / 2));
    begin += offset;
  }
}

function matchWordInitials(query, item, wordMatchMap, start = 0) {
  const words = item.words;
  if (start >= words.length) return null;
  const q = codePoints(query);
  const wordChars = words.map(codePoints);
  const matched = [];
  let qi = 0;
  let wi = start;
  let ci = 0;
  let firstFound = -1;
  while (qi < q.length) {
    const qc = q[qi++];
    while (true) {
      if (wi >= words.length) {
        if (firstFound >= 0) {
          return matchWordInitials(query, item, wordMatchMap, firstFound + 1);
        }
        return null;
      }
      if (wordMatchMap[wi] !== UNUSED) {
        wi++;
        ci = 0;
        continue;
      }
      const word = wordChars[wi];
      if (ci < word.length) {
        const wc = word[ci++];
        if (qc === wc) {
          matched.push(wi);
          if (firstFound === -1) firstFound = wi;
          break;
        }
      }
      wi++;
      ci = 0;
    }
  }
  const sub = matchWordInitials(query, item, wordMatchMap, firstFound + 1);
  if (sub) {
    const countMain = (m) => m.matched.filter((i) => item.groups[i] === item.mainGroup).length;
    if (countMain(sub) > countMain({ matched })) return sub;
  }
  return { matched };
}

function bestWordStartswith(query, item, wordMatchMap, remainingQueryWords) {
  let useShortest = false;
  for (const other of remainingQueryWords) {
    if (other.startsWith(query)) {
      useShortest = true;
      break;
    }
  }
  let bestSize = Infinity;
  let bestIndex = -1;
  let bestInMain = false;
  for (let i = 0; i < item.words.length; i++) {
    if (wordMatchMap[i] !== UNUSED) continue;
    const word = item.words[i];
    const inMain = item.groups[i] === item.mainGroup;
    if (!word.startsWith(query)) continue;
    let newBest = false;
    if (useShortest) {
      if (word.length < bestSize) newBest = true;
    } else if (!bestInMain) {
      newBest = true;
    }
    if (newBest) {
      bestIndex = i;
      bestSize = word.length;
      bestInMain = inMain;
    }
  }
  return bestIndex;
}

function fuzzyWordIndex(query, item, wordMatchMap) {
  for (let i = 0; i < item.words.length; i++) {
    if (wordMatchMap[i] !== UNUSED) continue;
    const errors = getFuzzyMatchErrors(query, item.words[i]);
    if (errors >= 0) return { index: i, errors };
  }
  return { index: -1, errors: 0 };
}

function scoreQueryAgainstWords(queryWords, item) {
  const wordMatchMap = new Array(item.words.length).fill(UNUSED);
  let score = item.deprecated ? 500 : 1000;

  for (let qi = 0; qi < queryWords.length; qi++) {
    const qw = queryWords[qi];
    {
      const wi = bestWordStartswith(qw, item, wordMatchMap, queryWords.slice(qi + 1));
      if (wi >= 0) {
        score += item.groups[wi] === item.mainGroup ? 10 : 9;
        wordMatchMap[wi] = qi;
        continue;
      }
    }
    {
      const m = matchWordInitials(qw, item, wordMatchMap);
      if (m) {
        const allMain = m.matched.every((i) => item.groups[i] === item.mainGroup);
        score += allMain ? 4 : 3;
        for (const i of m.matched) wordMatchMap[i] = qi;
        continue;
      }
    }
    {
      const f = fuzzyWordIndex(qw, item, wordMatchMap);
      if (f.index >= 0) {
        score += 3 - f.errors;
        wordMatchMap[f.index] = qi;
        continue;
      }
    }
    return null;
  }

  const indices = wordMatchMap.filter((v) => v !== UNUSED);
  for (let i = 0; i < indices.length - 1; i++) {
    if (indices[i] > indices[i + 1]) score -= 1;
  }
  return score;
}

export class StringSearch {
  constructor({ main = "last", recentCache = null } = {}) {
    this.items = [];
    this.mainHeuristic = main;
    this.recentCache = recentCache;
  }

  add(text, userData, weight = 0) {
    const { words, groups } = extractNormalizedWords(text);
    let mainGroup = 0;
    if (groups.length) {
      if (this.mainHeuristic === "last") mainGroup = groups[groups.length - 1];
      else if (this.mainHeuristic === "all") {
        groups.fill(0);
        mainGroup = 0;
      }
    }
    let mainLength = 0;
    for (let i = 0; i < words.length; i++) {
      if (groups[i] === mainGroup) mainLength += words[i].length;
    }
    const recentTime = this.recentCache ? this.recentCache.get(text) ?? -1 : -1;
    this.items.push({
      text,
      data: userData,
      words,
      groups,
      mainGroup,
      mainLength,
      totalLength: text.length,
      weight,
      recentTime,
      deprecated: text.includes("eprecated"),
    });
    return this;
  }

  query(queryText) {
    const { words: queryWords } = extractNormalizedWords(queryText);
    const byScore = new Map();
    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      const score = scoreQueryAgainstWords(queryWords, item);
      if (score === null) continue;
      if (!byScore.has(score)) byScore.set(score, []);
      byScore.get(score).push(i);
    }
    const scores = [...byScore.keys()].sort((a, b) => b - a);
    const result = [];
    for (const score of scores) {
      const indices = byScore.get(score);
      if (score === scores[0] && queryText.length > 0) {
        indices.sort((a, b) => {
          const ia = this.items[a];
          const ib = this.items[b];
          return ia.mainLength - ib.mainLength || ia.totalLength - ib.totalLength;
        });
        indices.sort((a, b) => this.items[b].weight - this.items[a].weight);
      }
      if (queryText.length <= 1) {
        indices.sort((a, b) => this.items[b].recentTime - this.items[a].recentTime);
      }
      for (const i of indices) result.push(this.items[i]);
    }
    return result;
  }
}
