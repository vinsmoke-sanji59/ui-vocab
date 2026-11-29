#!/usr/bin/env node
// 词库校验：字段完整、id 唯一、别名不冲突、引用不悬空
import { loadData, normalize, c, FW_LABELS } from '../lib/vocab.mjs';
import { missingChars } from '../lib/pinyin.mjs';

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
    if (t.equiv) {
      for (const [k, v] of Object.entries(t.equiv)) {
        if (!FW_LABELS[k]) errors.push(`${t.id}: equiv 里有未知框架 ${k}（可选 ${Object.keys(FW_LABELS).join('/')}）`);
        if (v !== null && typeof v !== 'string') errors.push(`${t.id}: equiv.${k} 必须是字符串或 null`);
        if (v === '') errors.push(`${t.id}: equiv.${k} 是空字符串，无对应请写 null`);
      }
      if (!Object.values(t.equiv).some((v) => v)) warnings.push(`${t.id}: equiv 全为 null，可以整个删掉`);
    }
  }

  // 拼音表覆盖：新增汉字后需要 npm run build:pinyin
  const allText = data.terms
    .map((t) => [t.zh, t.canonical, t.oneLine, ...(t.aliases || [])].filter(Boolean).join(''))
    .join('');
  const miss = missingChars(allText);
  if (miss.length) warnings.push(`${miss.length} 个汉字没有拼音映射（${miss.slice(0, 12).join(' ')}${miss.length > 12 ? ' …' : ''}）→ npm run build:pinyin`);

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
