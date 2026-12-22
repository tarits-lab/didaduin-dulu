/* ===== KONSTANTA WARNA DADU & PIP ===== */
export const DICE_STYLE = {
  1: { bg: '#F5C754', pip: '#4B00E0' },
  2: { bg: '#7FC8D6', pip: '#D92B04' },
  3: { bg: '#F28B82', pip: '#00A86B' },
  4: { bg: '#B14EFF', pip: '#D4FF00' },
  5: { bg: '#B8FF2E', pip: '#C8005A' },
  6: { bg: '#FF2E88', pip: '#00E5FF' },
};

export const PIP_MAP = {
  1: [[30, 30]],
  2: [[15, 15], [45, 45]],
  3: [[15, 15], [30, 30], [45, 45]],
  4: [[15, 15], [45, 15], [15, 45], [45, 45]],
  5: [[15, 15], [45, 15], [30, 30], [15, 45], [45, 45]],
  6: [[15, 15], [45, 15], [15, 30], [45, 30], [15, 45], [45, 45]],
};

/* ===== SVG DADU ===== */
export function buildDieSvg(val) {
  const st = DICE_STYLE[val];
  if (!st) return '';
  const pips = PIP_MAP[val].map(([x, y]) =>
    `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${st.pip}" stroke="#2F3E2C" stroke-width="2"/>`
  ).join('');
  return `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">${pips}</svg>`;
}

/* ===== RANDOM & UTIL ===== */
export function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ===== DASAR DADU ===== */
export function rollDice(n) {
  return Array.from({ length: n }, () => Math.floor(Math.random() * 6) + 1);
}
export function sum(arr) { return arr.reduce((a, b) => a + b, 0); }
export function hasDuplicates(arr) { return new Set(arr).size !== arr.length; }
export function totalOutcomes(n) { return 6 ** n; }

export function factorial(n) {
  if (n <= 1) return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
export function countValues(arr) {
  return arr.reduce((a, v) => (a[v] = (a[v] || 0) + 1, a), {});
}

export function multisetPermutations(arr) {
  const counts = countValues(arr);
  const denom = Object.values(counts).reduce((a, c) => a * factorial(c), 1);
  return factorial(arr.length) / denom;
}

/* ===== DISTRIBUSI SUM ===== */
export function countWaysSum(n, target) {
  let dp = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(dp.length + 6).fill(0);
    for (let s = 0; s < dp.length; s++)
      for (let face = 1; face <= 6; face++) next[s + face] += dp[s];
    dp = next;
  }
  return dp[target] || 0;
}

export function listOrderedCombos(n, target) {
  const result = [], current = [];
  function rec(remaining, left) {
    if (left === 0) { if (remaining === 0) result.push([...current]); return; }
    for (let face = 1; face <= 6; face++) {
      if (remaining - face < 0) break;
      current.push(face); rec(remaining - face, left - 1); current.pop();
    }
  }
  rec(target, n);
  return result;
}

export function listMultisetCombos(n, target) {
  const result = [], current = [];
  function rec(remaining, left, minFace) {
    if (left === 0) { if (remaining === 0) result.push([...current]); return; }
    for (let face = minFace; face <= 6; face++) {
      if (remaining - face < 0) break;
      current.push(face); rec(remaining - face, left - 1, face); current.pop();
    }
  }
  rec(target, n, 1);
  return result;
}

export function atLeastOneSixProb(n) { return 1 - (5 / 6) ** n; }

export function computeDerived(roll) {
  const n = roll.length, total = sum(roll), outcomes = totalOutcomes(n);
  const dups = hasDuplicates(roll), perms = dups ? multisetPermutations(roll) : null;
  const ways = countWaysSum(n, total);
  return {
    total, totalOutcomes: outcomes, exactProbability: 1 / outcomes,
    hasDuplicates: dups,
    multisetProbability: perms ? perms / outcomes : null,
    multisetPermutations: perms,
    sameTotalCount: ways, sameTotalProbability: ways / outcomes,
    sameTotalOrdered: listOrderedCombos(n, total),
    sameTotalMultisets: listMultisetCombos(n, total),
    atLeastOneSixProb: atLeastOneSixProb(n),
  };
}

/* ===== SAMPLE KOMBINASI ===== */
export function sampleCombos(list, match, limit = 10) {
  if (list.length <= limit) return { items: list, truncated: false, total: list.length };
  const matchStr = match ? match.join('-') : null;
  const others = list.filter(c => c.join('-') !== matchStr);
  const picked = shuffle(others).slice(0, matchStr ? limit - 1 : limit);
  if (matchStr) {
    const found = list.find(c => c.join('-') === matchStr);
    if (found) picked.unshift(found);
  }
  return { items: shuffle(picked), truncated: true, total: list.length };
}

/* ===== FORMAT PERSEN ===== */
const SUP = {'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
export function toSup(n) { return String(n).split('').map(c => SUP[c] || c).join(''); }
export function formatTinyPct(prob) {
  const p = prob * 100;
  const exp = Math.floor(Math.log10(p));
  const mantissa = (p / Math.pow(10, exp)).toFixed(2).replace('.', ',');
  return `${mantissa} × 10${toSup(exp)}%`;
}
export function formatPct(prob) {
  const p = prob * 100;
  if (p === 0) return '0%';
  if (p >= 1) return p.toFixed(2).replace('.', ',') + '%';
  if (p >= 0.01) return p.toFixed(4).replace('.', ',') + '%';
  return formatTinyPct(prob);
}
export function formatPctHuman(prob) {
  const p = prob * 100;
  if (p > 0 && p < 0.01) return 'hampir 0 (≈ 0%)';
  return formatPct(prob);
}
export function isTinyProb(prob) { return prob > 0 && prob * 100 < 0.01; }

/* ===== TIMESTAMP ===== */
export function formatRelativeTime(ts, now = Date.now()) {
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const diff = Math.max(0, now - ts);
  if (diff < 60 * 1000) return 'just now';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(diff / 3600000);
  if (diff < ONE_DAY_MS) return `${hours} jam lalu`;
  const date = new Date(ts);
  const tgl = date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const jam = date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
  return `${tgl}, ${jam}`;
}
export function isOldTimestamp(ts, now = Date.now()) {
  return (now - ts) >= 24 * 60 * 60 * 1000;
}

/* ===== ANGKA DECORATE ===== */
export function decorateNumbers(str) {
  return String(str).replace(/(\d+(?:[.,]\d+)*)/g, '<span class="num">$1</span>');
}