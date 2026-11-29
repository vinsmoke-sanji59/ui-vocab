// 词库加载、模糊匹配、终端渲染
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_PATH = join(ROOT, 'data', 'terms.json');
export const ROOT_DIR = ROOT;

export function loadData() {
  const raw = readFileSync(DATA_PATH, 'utf8');
  const data = JSON.parse(raw);
  data.terms = data.terms || [];
  return data;
}

/** 去掉大小写、空白、标点，方便中英混搜 */
export function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\s\-_·、,，.。:：;；()（）[\]【】/\\'"“”‘’!！?？]+/g, '');
}

function bigrams(s) {
  const m = new Map();
  for (let i = 0; i < s.length - 1; i++) {
    const k = s.slice(i, i + 2);
    m.set(k, (m.get(k) || 0) + 1);
  }
  return m;
}

/** Sørensen–Dice 系数，用于拼写近似 / 中文近似 */
export function dice(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const pool = bigrams(a);
  let hits = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const k = b.slice(i, i + 2);
    const c = pool.get(k) || 0;
    if (c > 0) {
      pool.set(k, c - 1);
      hits++;
    }
  }
  return (2 * hits) / (a.length + b.length - 2);
}

function scoreField(field, nq) {
  if (!field) return 0;
  if (field === nq) return 1;
  if (field.includes(nq)) return 0.86 + 0.1 * (nq.length / field.length);
  if (nq.includes(field) && field.length >= 2) return 0.72;
  return dice(nq, field) * 0.72;
}

const FIELD_WEIGHTS = { canonical: 1, zh: 1, id: 0.95, alias: 0.97 };

function tokenScores(term, query) {
  const tokens = String(query).split(/\s+/).filter(Boolean);
  const scores = [];

  for (const token of tokens) {
    const nq = normalize(token);
    if (!nq) continue;

    let best = 0;
    const fields = [
      [term.canonical, FIELD_WEIGHTS.canonical],
      [term.zh, FIELD_WEIGHTS.zh],
      [String(term.id).replace(/-/g, ' '), FIELD_WEIGHTS.id],
      ...(term.aliases || []).map((a) => [a, FIELD_WEIGHTS.alias]),
    ];
    for (const [raw, w] of fields) {
      best = Math.max(best, scoreField(normalize(raw), nq) * w);
    }
    // 语义兜底：一句话描述命中
    if (best < 0.5 && term.oneLine && normalize(term.oneLine).includes(nq) && nq.length >= 2) {
      best = Math.max(best, 0.45);
    }
    scores.push(best);
  }
  return scores;
}

export function scoreTerm(term, query, mode = 'and') {
  const scores = tokenScores(term, query);
  if (!scores.length) return 0;
  return mode === 'or' ? Math.max(...scores) : Math.min(...scores);
}

function run(data, query, { limit, threshold, mode }) {
  const results = [];
  for (const term of data.terms) {
    const score = scoreTerm(term, query, mode);
    if (score >= threshold) results.push({ term, score });
  }
  results.sort((a, b) => b.score - a.score || a.term.id.localeCompare(b.term.id));
  return results.slice(0, limit);
}

export function search(data, query, { limit = 5, threshold = 0.32 } = {}) {
  const strict = run(data, query, { limit, threshold, mode: 'and' });
  if (strict.length) return strict;
  // 多词查询里带了修饰词（如 "glass tailwind"）时退化成任一命中
  const tokens = String(query).split(/\s+/).filter(Boolean);
  if (tokens.length > 1) return run(data, query, { limit, threshold, mode: 'or' });
  return strict;
}

export function findById(data, id) {
  const nid = normalize(id);
  return data.terms.find((t) => normalize(t.id) === nid) || data.terms.find((t) => t.id === id);
}

export function refLabel(data, id) {
  const t = findById(data, id);
  return t ? `${t.zh || t.canonical}` : id;
}

// ---------- 终端渲染 ----------

const useColor = process.env.NO_COLOR == null && process.stdout.isTTY !== false;
const paint = (code) => (s) => (useColor ? `\u001b[${code}m${s}\u001b[0m` : String(s));
export const c = {
  bold: paint('1'),
  dim: paint('2'),
  red: paint('31'),
  green: paint('32'),
  yellow: paint('33'),
  blue: paint('34'),
  magenta: paint('35'),
  cyan: paint('36'),
  gray: paint('90'),
};

const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/;

export function width(s) {
  const plain = String(s).replace(/\u001b\[[0-9;]*m/g, '');
  let w = 0;
  for (const ch of plain) w += WIDE.test(ch) ? 2 : 1;
  return w;
}

function padEnd(s, n) {
  return s + ' '.repeat(Math.max(0, n - width(s)));
}

function wrap(text, indent = '', max = 96) {
  const src = String(text);
  const tokens = src.match(/[A-Za-z0-9_\-./()[\]{}:;,'"#%!@&*+=<>?~^$|\\]+|\s+|./gsu) || [];
  const lines = [];
  const base = width(indent);
  let line = '';
  let lineW = base;

  for (const tok of tokens) {
    if (tok === '\n') {
      lines.push(line);
      line = '';
      lineW = base;
      continue;
    }
    const w = width(tok);
    if (line && lineW + w > max) {
      lines.push(line.replace(/\s+$/, ''));
      const t = tok.replace(/^\s+/, '');
      line = t;
      lineW = base + width(t);
    } else {
      line += tok;
      lineW += w;
    }
  }
  if (line) lines.push(line.replace(/\s+$/, ''));
  return lines.join('\n' + indent || '\n');
}

const LABEL = '  ' + c.gray('别名') + ' ';
const ROLE = (d) => '  ' + c.gray(d) + ' ';

export function formatCard(data, term, { verbose = false } = {}) {
  const cat = data.categories?.[term.category]?.label || term.category;
  const title = `${c.bold(c.cyan(term.zh || term.canonical))}  ${c.gray(term.canonical)}`;
  const head = padEnd(title, 52) + c.magenta(`[${cat}]`);
  const out = [head, '  ' + c.bold(term.oneLine || '')];

  const aliases = (term.aliases || []).map((a) => c.yellow(a));
  if (aliases.length) out.push(LABEL + wrap(aliases.join(' · '), '', 92));

  if (term.css) out.push(ROLE('CSS ') + wrap(term.css, '', 92));
  if (term.tailwind) out.push(ROLE('TW  ') + wrap(term.tailwind, '', 92));

  for (const cf of term.confusedWith || []) {
    out.push(ROLE('易混') + wrap(`${c.bold(refLabel(data, cf.id))} — ${cf.note}`, '', 92));
  }
  if (term.notFor) out.push(ROLE('慎用') + c.yellow(wrap(term.notFor, '', 92).trim()));

  if (verbose) {
    out.push(ROLE('ID  ') + c.gray(term.id));
  }
  return out.join('\n');
}

export function formatOneLine(term) {
  return `${c.cyan(term.zh || term.canonical)} ${c.gray('(' + term.canonical + ')')} ${c.gray('— ' + (term.oneLine || ''))}`;
}
