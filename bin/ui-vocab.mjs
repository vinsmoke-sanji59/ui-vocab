#!/usr/bin/env node
// ui-vocab CLI：把一句模糊的中文/英文描述变成一个准确的术语 + 可直接用的 CSS
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { loadData, search, findById, formatCard, formatEquiv, FW_LABELS, c, ROOT_DIR } from '../lib/vocab.mjs';

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith('--')));
const words = argv.filter((a) => !a.startsWith('--'));
const has = (f) => flags.has(`--${f}`);

function limitArg(def = 5) {
  const item = argv.find((a) => a.startsWith('--limit='));
  return item ? Number(item.split('=')[1]) : def;
}

function help() {
  console.log(`ui-vocab — 说出效果名，拿到代码

用法：
  ui-vocab <描述...>        搜词条（中英混搜、口语也行）
  ui-vocab show <id>        看单条完整词条
  ui-vocab list [category]  列出全部 / 某分类
  ui-vocab build            由 data/terms.json 重建 references/ 与 demo/
  ui-vocab add              交互式登记新词条
  ui-vocab add --from-file=f.json   从 JSON 批量登记（- 表示 stdin）
  ui-vocab alias <id> <别名> 给已有词条加别名（最快、最常用）
  ui-vocab fw [框架]        看某个框架的对应组件（shadcn/antd/element/native）
  ui-vocab check            校验词库（字段、重复别名、悬空引用）
  ui-vocab open             打开 demo/index.html 看效果

选项：
  --json        机器可读输出（给 agent 用）
  --limit=N     返回条数，默认 5
  --all         不过滤低分结果
  --quiet       只输出一行摘要
  --fw=shadcn   只显示某个框架的映射
  --fuzzy       整句描述时给出低置信候选（默认关闭：宁可空手，不要错配）
  --force       add 时忽略校验错误（不建议）

分类：${Object.keys(loadData().categories).join(' / ')}

例：
  ui-vocab 磨砂玻璃
  ui-vocab 那个从下面滑上来的
  ui-vocab glass tailwind
  ui-vocab mosha             # 拼音也行
  ui-vocab fw shadcn         # shadcn 里对应哪些组件`);
}

async function openDemo() {
  const file = join(ROOT_DIR, 'demo', 'index.html');
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
  spawn(cmd, [file], { stdio: 'ignore', detached: true }).unref();
  console.log(`opened ${file}`);
}

function fwOnly() {
  const item = argv.find((a) => a.startsWith('--fw='));
  return item ? item.split('=')[1] : null;
}

function out(term, data, opts) {
  if (has('json')) return JSON.stringify(term, null, 2);
  if (has('quiet')) {
    const hit = term.aliases?.find((a) => true);
    return `${c.cyan(term.zh || term.canonical)} ${c.gray('· ' + term.canonical)} ${c.gray('[' + term.category + ']')}${hit ? '' : ''}`;
  }
  return formatCard(data, term, { ...opts, fw: fwOnly() });
}

async function main() {
  const [cmd, ...rest0] = words;
  const rest = rest0;
  const rest_ = rest0;

  if (has('help') || cmd === 'help' || cmd === '-h') return help();

  if (cmd === 'add') {
    const add = await import('./add.mjs');
    const fileArg = argv.find((a) => a.startsWith('--from-file='));
    if (fileArg) {
      const ok = await add.runAddFromSource(fileArg.split('=').slice(1).join('='), { force: has('force') });
      process.exit(ok ? 0 : 1);
    }
    if (has('from-stdin')) {
      const ok = await add.runAddFromSource('-', { force: has('force') });
      process.exit(ok ? 0 : 1);
    }
    const ok = await add.runAdd({ force: has('force') });
    process.exit(ok ? 0 : 1);
  }

  if (cmd === 'alias') {
    const [id, ...rest] = rest_;
    if (!id || !rest.length) {
      console.error('用法：ui-vocab alias <词条 id> <别名>');
      process.exit(1);
    }
    const add = await import('./add.mjs');
    try {
      add.printReport(await add.commitAlias(id, rest.join(' ')));
    } catch (e) {
      console.error(c.red(String(e.message)));
      process.exit(1);
    }
    return;
  }

  if (cmd === 'fw') {
    const data = loadData();
    const pick = rest_[0];
    const keys = pick ? [pick] : Object.keys(FW_LABELS);
    for (const k of keys) {
      if (!FW_LABELS[k]) {
        console.error(`未知框架：${k}（可选 ${Object.keys(FW_LABELS).join(' / ')}）`);
        process.exit(1);
      }
      const rows = data.terms.filter((t) => t.equiv && t.equiv[k]);
      console.log(`\n${c.bold(FW_LABELS[k])} ${c.gray('(' + rows.length + ' 条有对应)')}`);
      for (const t of rows) {
        console.log(`  ${(t.zh || t.canonical).padEnd(18)}${c.cyan(t.equiv[k])}  ${c.gray('#' + t.id)}`);
      }
    }
    console.log();
    return;
  }

  if (cmd === 'build') {
    const { buildReferences, buildDemo } = await import('../lib/build.mjs');
    const data = loadData();
    console.log(buildReferences(data).join('\n'));
    console.log(buildDemo(data));
    return;
  }

  if (cmd === 'check') {
    const { check } = await import('./check.mjs');
    const ok = check();
    process.exit(ok ? 0 : 1);
  }

  if (cmd === 'open') return openDemo();

  const data = loadData();

  if (cmd === 'list') {
    const cat = rest[0];
    const terms = cat ? data.terms.filter((t) => t.category === cat) : data.terms;
    if (!terms.length) {
      console.error(`没有这个分类：${cat}`);
      process.exit(1);
    }
    if (has('json')) return console.log(JSON.stringify(terms, null, 2));
    for (const [key, meta] of Object.entries(data.categories)) {
      const group = terms.filter((t) => t.category === key);
      if (!group.length) continue;
      console.log(`\n${c.bold(meta.label)} ${c.gray('(' + key + ', ' + group.length + ')')}`);
      for (const t of group) {
        console.log(`  ${t.zh || t.canonical}`.padEnd(24) + c.gray(t.canonical) + c.gray(`  #${t.id}`));
      }
    }
    console.log();
    return;
  }

  if (cmd === 'show') {
    const id = rest.join(' ');
    const term = findById(data, id) || search(data, id, { limit: 1 })[0]?.term;
    if (!term) {
      console.error(`没找到：${id}`);
      process.exit(1);
    }
    console.log(out(term, data, { verbose: true }));
    return;
  }

  // 默认：搜索
  const query = words.join(' ').trim();
  if (!query) return help();

  const results = search(data, query, {
    limit: limitArg(),
    threshold: has('all') ? 0 : 0.32,
    fuzzy: has('fuzzy'),
  });
  if (!results.length) {
    console.error(`${c.yellow('没有匹配')}：${query}`);
    console.error(c.gray('试试更短的关键词（2～4 个字最准），整句加 --fuzzy 拿候选，或 `ui-vocab list` 浏览全部词条。'));
    process.exit(1);
  }

  if (has('json')) {
    return console.log(JSON.stringify(results.length === 1 ? results[0].term : results.map((r) => r.term), null, 2));
  }

  if (has('quiet')) {
    for (const r of results) console.log(out(r.term, data));
    return;
  }

  if (has('fuzzy')) console.log(c.yellow('⚠ 低置信候选') + c.gray('（整句模糊匹配，需要确认；准度不如关键词）') + '\n');

  results.forEach((r, i) => {
    if (i > 0) console.log(c.gray('  ·'));
    console.log(out(r.term, data, { verbose: results.length === 1 }));
    if (results.length > 1) console.log(c.gray(`  ${(r.score * 100).toFixed(0)}%`));
    console.log();
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
