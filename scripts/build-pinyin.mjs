#!/usr/bin/env node
// 生成 data/pinyin.json：词库里出现的所有汉字的无调拼音
// 需要 python3 + pypinyin（仅生成时依赖，运行时零依赖）：
//   pip3 install --user pypinyin && npm run build:pinyin
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'pinyin.json');

const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const SEARCH_FIELDS = ['zh', 'canonical', 'oneLine', 'notFor'];

const data = JSON.parse(readFileSync(join(ROOT, 'data', 'terms.json'), 'utf8'));
const chars = new Set();

function collect(s) {
  for (const ch of String(s || '')) if (CJK.test(ch)) chars.add(ch);
}

for (const t of data.terms) {
  for (const f of SEARCH_FIELDS) collect(t[f]);
  for (const a of t.aliases || []) collect(a);
  for (const cf of t.confusedWith || []) collect(cf.note);
}

const list = [...chars].sort();
const py = `
import json, sys
from pypinyin import pinyin, Style
chars = json.loads(sys.stdin.read())
out = {}
for ch in chars:
    rs = pinyin(ch, style=Style.NORMAL, heteronym=True)
    vals = []
    for r in (rs[0] if rs else []):
        v = r.lower()
        if v and v not in vals:
            vals.append(v)
    out[ch] = "|".join(vals[:3])
print(json.dumps(out, ensure_ascii=False, sort_keys=True))
`;

let json;
try {
  const stdout = execFileSync('python3', ['-c', py], {
    input: JSON.stringify(list),
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  json = JSON.parse(stdout);
} catch (e) {
  console.error('生成失败：需要 python3 与 pypinyin');
  console.error('  pip3 install --user pypinyin');
  console.error(String(e.message).slice(0, 300));
  process.exit(1);
}

const cleaned = {};
for (const [ch, v] of Object.entries(json)) if (v) cleaned[ch] = v;

writeFileSync(OUT, JSON.stringify(cleaned, null, 0) + '\n');
console.log(`data/pinyin.json: ${Object.keys(cleaned).length} 个字符（词库共 ${list.length} 个汉字）`);
