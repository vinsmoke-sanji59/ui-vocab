#!/usr/bin/env node
// 词库校验：字段完整、id 唯一、别名不冲突、引用不悬空
import { loadData, normalize } from '../lib/vocab.mjs';
import { c } from '../lib/vocab.mjs';

const REQUIRED = ['id', 'category', 'canonical', 'oneLine'];
const RECOMMENDED = ['zh', 'aliases'];

export function check({ quiet = false } = {}) {
  const data = loadData();
  const errors = [];
  const warnings = [];
  const ids = new Set();
  const aliasOwner = new Map();

  for (const t of data.terms) {
    for (const f of REQUIRED) {
      if (!t[f] || (Array.isArray(t[f]) && !t[f].length)) errors.push(`${t.id || '(no id)'}: 缺少必填字段 ${f}`);
    }
    for (const f of RECOMMENDED) {
      if (!t[f] || (Array.isArray(t[f]) && !t[f].length)) warnings.push(`${t.id}: 建议补上 ${f}`);
    }
    if (!data.categories[t.category]) errors.push(`${t.id}: 未知分类 ${t.category}`);
    if (ids.has(t.id)) errors.push(`${t.id}: id 重复`);
    ids.add(t.id);
    if (t.zh && t.zh.length > 10) warnings.push(`${t.id}: zh 过长（${t.zh.length} 字），它应当是短名而非描述`);

    for (const a of t.aliases || []) {
      const n = normalize(a);
      if (!n) errors.push(`${t.id}: 空别名`);
      if (aliasOwner.has(n) && aliasOwner.get(n) !== t.id) {
        warnings.push(`别名「${a}」同时属于 ${aliasOwner.get(n)} 和 ${t.id}`);
      } else {
        aliasOwner.set(n, t.id);
      }
    }
    if (normalize(t.zh) && aliasOwner.has(normalize(t.zh)) && aliasOwner.get(normalize(t.zh)) !== t.id) {
      warnings.push(`中文名「${t.zh}」与 ${aliasOwner.get(normalize(t.zh))} 的别名重复`);
    }
    for (const cf of t.confusedWith || []) {
      if (!cf.id) errors.push(`${t.id}: confusedWith 缺 id`);
      else if (!data.terms.some((x) => x.id === cf.id)) errors.push(`${t.id}: confusedWith 指向不存在的 ${cf.id}`);
      if (cf.id === t.id) errors.push(`${t.id}: confusedWith 指向自己`);
      if (!cf.note) warnings.push(`${t.id}: confusedWith(${cf.id}) 建议写 note 说明差异`);
    }
    if (!t.css && !t.tailwind && t.category !== 'motion' && t.category !== 'state') {
      warnings.push(`${t.id}: 没有 css / tailwind，agent 拿不到落地方案`);
    }
  }

  const byCat = Object.keys(data.categories)
    .map((k) => `${k}:${data.terms.filter((t) => t.category === k).length}`)
    .join('  ');

  if (!quiet) {
    console.log(`${c.bold('词条')} ${data.terms.length} 条  ${c.gray(byCat)}`);
    for (const w of warnings) console.log(`${c.yellow('warn')} ${w}`);
    for (const e of errors) console.log(`${c.red('error')} ${e}`);
    console.log(errors.length ? c.red(`\n${errors.length} 个错误, ${warnings.length} 个警告`) : c.green(`\n通过（${warnings.length} 个警告）`));
  }
  return errors.length === 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(check() ? 0 : 1);
}
