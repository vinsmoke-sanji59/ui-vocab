// 拼音检索：data/pinyin.json 由词库里的汉字生成（npm run build:pinyin）
// 值形如 "dan|tan"，用 | 分隔多音字的多个读音
import { readFileSync } from 'node:fs';
import { PINYIN_PATH } from './paths.mjs';

const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const LATIN_ONLY = /^[a-z0-9]+$/;
let MAP = null;

function map() {
  if (!MAP) {
    try {
      MAP = JSON.parse(readFileSync(PINYIN_PATH, 'utf8'));
    } catch {
      MAP = {};
    }
  }
  return MAP;
}

export function missingChars(text) {
  const m = map();
  const out = new Set();
  for (const ch of String(text || '')) if (CJK.test(ch) && !m[ch]) out.add(ch);
  return [...out];
}

const cache = new Map();
const MAX_VARIANTS = 24;

/**
 * 把一个中文字段展开成若干读音组合
 * [{ syllables: ['mo','sha'], full: 'mosha', initials: 'ms' }, ...]（主读音在前）
 */
export function variants(str) {
  const key = String(str || '');
  if (cache.has(key)) return cache.get(key);

  const opts = [];
  for (const ch of key) {
    if (!CJK.test(ch)) continue;
    const raw = map()[ch];
    if (!raw) {
      cache.set(key, []);
      return [];
    }
    opts.push(raw.split('|'));
  }
  if (!opts.length) {
    cache.set(key, []);
    return [];
  }

  let combos = [[]];
  for (const opt of opts) {
    const next = [];
    for (const combo of combos) {
      for (const syl of opt) {
        next.push([...combo, syl]);
        if (next.length >= MAX_VARIANTS) break;
      }
      if (next.length >= MAX_VARIANTS) break;
    }
    combos = next;
  }

  const result = combos.map((syllables) => ({
    syllables,
    full: syllables.join(''),
    initials: syllables.map((s) => s[0]).join(''),
  }));
  cache.set(key, result);
  return result;
}

/** 兼容旧调用：主读音的全拼与首字母 */
export function toPinyin(str) {
  return variants(str)[0] || { syllables: [], full: '', initials: '' };
}

const isLatin = (q) => LATIN_ONLY.test(q);

/** query 能否被音节序列按前缀逐段吃掉："gsg" -> ga(o)|s(ao)|g(uo) */
export function syllablePrefixMatch(q, syllables) {
  if (!q || !syllables.length) return false;
  const seen = new Set();
  const go = (i, j) => {
    if (i === q.length) return true;
    if (j >= syllables.length) return false;
    const k = i * 100 + j;
    if (seen.has(k)) return false;
    const s = syllables[j];
    for (let n = 1; n <= s.length && i + n <= q.length; n++) {
      if (q.slice(i, i + n) === s.slice(0, n) && go(i + n, j + 1)) return true;
    }
    seen.add(k);
    return false;
  };
  return go(0, 0);
}

/** 拼音相似度：0 = 不适用或无匹配（query 必须全 latin，字段必须含汉字） */
export function pinyinScore(nq, field) {
  if (!isLatin(nq)) return 0;
  const list = variants(field);
  if (!list.length) return 0;

  let best = 0;
  for (const { syllables, full, initials } of list) {
    if (nq === full || nq === initials) return 1;
    if (syllablePrefixMatch(nq, syllables)) best = Math.max(best, 0.95);
    if (initials.startsWith(nq)) best = Math.max(best, 0.82);
    if (nq.length >= 3 && full.includes(nq)) best = Math.max(best, 0.8 + 0.1 * (nq.length / full.length));
  }
  return best;
}
