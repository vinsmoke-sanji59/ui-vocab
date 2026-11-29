// 登记新词条 / 新别名：agent 和人都能用的写入路径
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { DATA_PATH, loadData, normalize, findById, formatCard, c } from '../lib/vocab.mjs';
import { missingChars } from '../lib/pinyin.mjs';

export function slugify(s) {
  return String(s)
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

const REQUIRED = ['id', 'category', 'canonical', 'oneLine'];

/** 纯函数校验：交互式与非交互式共用 */
export function validateDraft(draft, data = loadData()) {
  const errors = [];
  const warnings = [];
  const term = {
    id: String(draft.id || '').trim(),
    category: String(draft.category || '').trim(),
    canonical: String(draft.canonical || '').trim(),
    zh: String(draft.zh || '').trim() || undefined,
    aliases: (Array.isArray(draft.aliases) ? draft.aliases : String(draft.aliases || '').split(/[,，、]/))
      .map((a) => String(a).trim())
      .filter(Boolean),
    oneLine: String(draft.oneLine || '').trim(),
    css: String(draft.css || '').trim() || undefined,
    tailwind: String(draft.tailwind || '').trim() || undefined,
    equiv: draft.equiv && typeof draft.equiv === 'object' && Object.keys(draft.equiv).length ? draft.equiv : undefined,
    confusedWith: draft.confusedWith || [],
    notFor: String(draft.notFor || '').trim() || undefined,
  };

  for (const f of REQUIRED) if (!term[f]) errors.push(`缺少必填字段 ${f}`);
  if (term.id && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(term.id)) errors.push(`id 只能是小写 kebab-case：${term.id}`);
  if (term.id && findById(data, term.id)) errors.push(`id 已存在：${term.id}`);
  if (term.category && !data.categories[term.category]) {
    errors.push(`分类非法：${term.category}（可选 ${Object.keys(data.categories).join(' / ')}）`);
  }
  if (term.zh && [...term.zh].length > 10) warnings.push(`zh 有 ${[...term.zh].length} 字，建议 ≤10 字（长描述放 oneLine）`);
  if (term.zh && findById(data, term.zh)) errors.push(`zh 与已有词条 id 冲突：${term.zh}`);

  const seen = new Set();
  for (const a of term.aliases) {
    const n = normalize(a);
    if (!n) continue;
    if (seen.has(n)) warnings.push(`重复别名：${a}`);
    seen.add(n);
    const owner = data.terms.find((t) => normalize(t.zh) === n || (t.aliases || []).some((x) => normalize(x) === n));
    if (owner) warnings.push(`别名「${a}」已属于 ${owner.id}，两条都会命中（确认不是同义词就用 --force 保留）`);
  }
  for (const cf of term.confusedWith) {
    if (!cf.id) errors.push('confusedWith 缺 id');
    else if (!data.terms.some((t) => t.id === cf.id)) errors.push(`confusedWith 指向不存在的词条：${cf.id}`);
    if (!cf.note) warnings.push(`confusedWith(${cf.id}) 建议补 note 说明差异`);
  }
  if (!term.css && !term.tailwind && !['motion', 'state'].includes(term.category)) {
    warnings.push('没有 css / tailwind，agent 拿不到落地方案');
  }
  if (!term.notFor) warnings.push('没有 notFor：这里最该写「什么时候会翻车」');
  if (!term.confusedWith.length) warnings.push('没有 confusedWith：大多数术语都有近亲');

  return { term, errors, warnings };
}

function writeData(data) {
  writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + '\n');
}

export function commitTerm(term) {
  const data = loadData();
  data.terms.push(term);
  writeData(data);
  return report(term);
}

export function commitAlias(id, alias) {
  const data = loadData();
  const term = findById(data, id);
  if (!term) throw new Error(`没有这个词条：${id}`);
  term.aliases = term.aliases || [];
  if (term.aliases.some((a) => normalize(a) === normalize(alias))) throw new Error(`已存在别名：${alias}`);
  term.aliases.push(alias);
  writeData(data);
  return report(term);
}

async function report(term) {
  let build = null;
  try {
    build = await import('../lib/build.mjs');
  } catch {
    build = null;
  }
  if (build) {
    const data = loadData();
    build.buildReferences(data);
    build.buildDemo(data);
  }
  const miss = missingChars(
    [term.zh, term.canonical, term.oneLine, term.notFor, ...(term.aliases || [])].filter(Boolean).join('')
  );
  const lines = [`${c.green('✓')} 已写入 ${term.id}（${term.zh || term.canonical}）`, '  references/ 与 demo/ 已重建'];
  if (miss.length) lines.push(`  ${c.yellow('注意')} 新字符没有拼音：${miss.join(' ')} → 运行 npm run build:pinyin`);
  return lines;
}

export function printReport(lines) {
  for (const l of lines) console.log(l);
}

// ---------------- 交互式 ----------------

function showPreview(term, data) {
  console.log('\n' + formatCard(data, term, { verbose: true }) + '\n');
}

export async function runAdd({ force = false } = {}) {
  const data = loadData();
  const cats = Object.keys(data.categories);

  // TTY：逐问逐答；管道/重定向：一次性读完 stdin 逐行取（脚本与 agent 都能跑）
  const tty = Boolean(stdin.isTTY);
  const rl = tty ? createInterface({ input: stdin, output: stdout }) : null;
  const queue = tty ? null : readFileSync(0, 'utf8').split('\n');
  const ask = async (q, def = '') => {
    const label = `${q}${def ? c.gray(` [${def}]`) : ''}: `;
    let a;
    if (rl) a = await rl.question(label);
    else {
      process.stdout.write(label + '\n');
      a = queue.length && queue[0] !== undefined ? queue.shift() : '';
    }
    a = String(a == null ? '' : a).trim();
    return a || def;
  };

  try {
    console.log(c.bold('登记新词条') + c.gray('（回车用默认值，Ctrl+C 取消）\n'));
    console.log(c.gray('分类：') + cats.map((k, i) => `${i + 1}.${k}(${data.categories[k].label})`).join('  '));
    const catIn = await ask('分类', 'effect');
    const category = /^\d+$/.test(catIn) ? cats[Number(catIn) - 1] : catIn;

    const zh = await ask('中文短名（如 玻璃拟态）');
    const canonical = await ask('英文规范名（如 Glassmorphism）');
    const id = await ask('id', slugify(canonical) || slugify(zh));
    const oneLine = await ask('一句话说明（是什么，不写实现）');
    const aliases = await ask('别名（逗号分隔，把你说错过的词也写上）');
    const css = await ask('CSS 片段（可空）');
    const tailwind = await ask('Tailwind（可空）');
    const cfIds = await ask('易混词条 id（逗号分隔，可空）');
    const notFor = await ask('慎用/翻车条件（可空）');

    const confusedWith = [];
    for (const cid of cfIds.split(/[,，、]/).map((s) => s.trim()).filter(Boolean)) {
      const note = await ask(`  与 ${cid} 的差异`);
      confusedWith.push({ id: cid, note });
    }

    const { term, errors, warnings } = validateDraft(
      { id, category, canonical, zh, oneLine, aliases, css, tailwind, confusedWith, notFor },
      data
    );

    showPreview(term, data);

    for (const w of warnings) console.log(`${c.yellow('warn')} ${w}`);
    if (errors.length && !force) {
      for (const e of errors) console.log(`${c.red('error')} ${e}`);
      console.log(c.red('\n未写入。修好后重跑，或 --force 强行写入（不建议）'));
      return false;
    }

    const ok = (await ask('写入？', 'y')).toLowerCase();
    if (ok === 'n' || ok === 'no') {
      console.log('已取消');
      return false;
    }
    printReport(await commitTerm(term));
    return true;
  } finally {
    if (rl) rl.close();
  }
}

/** 非交互：从文件或 stdin 读 JSON（单个对象或 {terms:[...]}） */
export async function runAddFromSource(source, { force = false } = {}) {
  const text = source === '-' ? readFileSync(0, 'utf8') : readFileSync(source, 'utf8');
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : parsed.terms ? parsed.terms : [parsed];
  let failed = 0;

  for (const draft of list) {
    const data = loadData();
    const { term, errors, warnings } = validateDraft(draft, data);
    for (const w of warnings) console.log(`${c.yellow('warn')} ${term.id}: ${w}`);
    if (errors.length && !force) {
      for (const e of errors) console.log(`${c.red('error')} ${term.id}: ${e}`);
      failed++;
      continue;
    }
    printReport(await commitTerm(term));
  }
  return failed === 0;
}
