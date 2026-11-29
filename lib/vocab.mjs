// 词库加载、模糊匹配、终端渲染
import { readFileSync } from 'node:fs';
import { DATA_PATH, ROOT_DIR } from './paths.mjs';
import { pinyinScore } from './pinyin.mjs';

export { DATA_PATH, ROOT_DIR };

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

const LATIN_ONLY = /^[a-z0-9]+$/;
const SHORT_LATIN = /^[a-z0-9]{1,2}$/;
const HAS_LATIN = /[a-z]/;
const CJK_TEXT = /[\u3400-\u9fff]/;

/** 纯英文查询只在「词首」匹配，避免 "gg" 命中 sta-gg-er、"tan" 命中 layou-t-animation */
function latinScore(raw, nq) {
  const words = String(raw)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (!words.length) return 0;
  if (words.join('') === nq) return 1;
  if (words.includes(nq)) return 0.98;
  if (SHORT_LATIN.test(nq)) return 0;
  if (words.some((w) => w.startsWith(nq))) return 0.9;
  // "easeout" 之于 "Ease-out for entrances"
  if (words.join('').startsWith(nq)) return 0.9;
  return 0;
}

function scoreField(raw, nq) {
  const field = normalize(raw);
  if (!field) return 0;
  if (LATIN_ONLY.test(nq)) {
    if (!HAS_LATIN.test(field)) return 0;
    const s = latinScore(raw, nq);
    // 「tab 焦点样式」这类中文别名里的英文只是辅料，不该压过 canonical 就叫 Tabs 的词条
    return CJK_TEXT.test(raw) ? Math.min(s, 0.9) : s;
  }
  if (field === nq) return 1;
  if (field.startsWith(nq)) return 0.95;
  if (field.includes(nq)) return 0.86 + 0.1 * (nq.length / field.length);
  if (nq.includes(field) && field.length >= 2) return 0.72;
  return dice(nq, field) * 0.7;
}

const FIELD_WEIGHTS = { canonical: 1, zh: 1, id: 0.95, alias: 0.94 };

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
      best = Math.max(best, scoreField(raw, nq) * w);
      // 拼音兜底：mosha / msbl / boli → 磨砂玻璃
      if (best < 0.95) best = Math.max(best, pinyinScore(nq, raw) * w * 0.9);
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

// ---------- 长句兜底：整句口语描述没有空格，AND/OR 都会空手 ----------

const blobCache = new Map();

function blobs(term) {
  if (blobCache.has(term.id)) return blobCache.get(term.id);
  const aliasText = [term.zh, term.canonical, ...(term.aliases || [])]
    .filter(Boolean)
    .map((x) => normalize(x))
    .join(' ');
  const descText = [term.oneLine, term.notFor].filter(Boolean).map((x) => normalize(x)).join(' ');
  const v = { aliasText, descText };
  blobCache.set(term.id, v);
  return v;
}

function coverage(nq, text) {
  let matched = 0;
  let total = 0;
  for (const n of [2, 3, 4]) {
    if (nq.length < n) continue;
    total += (nq.length - n + 1) * n;
    for (let i = 0; i + n <= nq.length; i++) {
      if (text.includes(nq.slice(i, i + n))) matched += n;
    }
  }
  return total ? matched / total : 0;
}

/** 最长公共子串长度（别名里能整段命中的部分） */
function longestCommon(a, b) {
  let best = 0;
  let row = new Uint16Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    const next = new Uint16Array(b.length + 1);
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        next[j] = prev + 1;
        if (next[j] > best) best = next[j];
      }
      prev = row[j];
    }
    row = next;
  }
  return best;
}

/** 整句描述的相似度：别名覆盖率 + 描述覆盖率 + 最长连续命中 */
export function looseScore(term, query) {
  const nq = normalize(query);
  if (nq.length < 4) return 0;
  const { aliasText, descText } = blobs(term);
  const aliasCov = coverage(nq, aliasText);
  const descCov = coverage(nq, descText);
  const lcs = Math.min(longestCommon(nq, aliasText) / nq.length, 0.6);
  return Math.min(0.95, 0.55 * aliasCov + 0.2 * descCov + 0.6 * lcs);
}

/** 高精度补充：查询里完整出现了某个别名（"从右边滑出来的编辑面板" 含别名 "从右边滑出"） */
function runContained(data, query, { limit }) {
  const nq = normalize(query);
  if (nq.length < 4) return [];
  const out = [];
  for (const term of data.terms) {
    let hit = 0;
    for (const a of [term.zh, term.canonical, ...(term.aliases || [])]) {
      const na = normalize(a);
      if (na.length >= 2 && nq.includes(na)) hit = Math.max(hit, na.length);
    }
    if (hit) out.push({ term, score: Math.min(0.95, 0.5 + (hit / nq.length) * 0.45), hit });
  }
  out.sort((a, b) => b.score - a.score || b.hit - a.hit || a.term.id.localeCompare(b.term.id));
  return out.slice(0, limit).map(({ term, score }) => ({ term, score }));
}

function runLoose(data, query, { limit, threshold }) {
  const out = [];
  for (const term of data.terms) {
    const score = looseScore(term, query);
    if (score >= threshold) out.push({ term, score });
  }
  out.sort((a, b) => b.score - a.score || a.term.id.localeCompare(b.term.id));
  return out.slice(0, limit);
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

export function search(data, query, { limit = 5, threshold = 0.32, fuzzy = false } = {}) {
  const strict = run(data, query, { limit, threshold, mode: 'and' });
  if (strict.length) return strict;
  // 多词查询里带了修饰词（如 "glass tailwind"）时退化成任一命中
  const tokens = String(query).split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    const any = run(data, query, { limit, threshold, mode: 'or' });
    if (any.length) return any;
  }
  // 整句里完整包含某个别名：高精度，可以放心返回
  const contained = runContained(data, query, { limit });
  if (contained.length) return contained;
  // 整句模糊候选：默认关闭，只有明确要候选时才给（宁可空手，不要错配）
  if (!fuzzy) return [];
  return runLoose(data, query, { limit, threshold: LOOSE_THRESHOLD });
}

export const LOOSE_THRESHOLD = 0.09;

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

export const FW_LABELS = { native: '原生', shadcn: 'shadcn/ui', antd: 'Ant Design', element: 'Element Plus' };

export function formatEquiv(term, only) {
  const e = term.equiv;
  if (!e) return '';
  const keys = only ? [only] : Object.keys(FW_LABELS);
  const parts = [];
  for (const k of keys) {
    if (!(k in e)) continue;
    const v = e[k];
    if (!v && !only) continue; // 默认不刷「无对应」，指定 --fw 时才明确告诉你没有
    parts.push(`${c.gray(FW_LABELS[k] || k)}: ${v ? c.cyan(v) : c.gray('无对应')}`);
  }
  return parts.join('  ·  ');
}

export function formatCard(data, term, { verbose = false, fw = null } = {}) {
  const cat = data.categories?.[term.category]?.label || term.category;
  const title = `${c.bold(c.cyan(term.zh || term.canonical))}  ${c.gray(term.canonical)}`;
  const head = padEnd(title, 52) + c.magenta(`[${cat}]`);
  const out = [head, '  ' + c.bold(term.oneLine || '')];

  const aliases = (term.aliases || []).map((a) => c.yellow(a));
  if (aliases.length) out.push(LABEL + wrap(aliases.join(' · '), '', 92));

  if (term.css) out.push(ROLE('CSS ') + wrap(term.css, '', 92));
  if (term.tailwind) out.push(ROLE('TW  ') + wrap(term.tailwind, '', 92));

  const equiv = formatEquiv(term, fw);
  if (equiv) out.push(ROLE(fw ? '框架' : '框架') + wrap(equiv, '', 92));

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
