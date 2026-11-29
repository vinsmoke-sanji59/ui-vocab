// 由 data/terms.json 生成 references/*.md 与 demo/index.html（单一数据源）
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadData, ROOT_DIR, FW_LABELS } from './vocab.mjs';

const REFS = join(ROOT_DIR, 'references');
const DEMO = join(ROOT_DIR, 'demo');

function termBlock(data, t) {
  const lines = [];
  lines.push(`### ${t.zh ? t.zh + ' — ' : ''}${t.canonical}`, '');
  lines.push(`\`${t.id}\`` + (t.aliases?.length ? ` · 别名：${t.aliases.join(' · ')}` : ''), '');
  lines.push(t.oneLine, '');
  if (t.css) lines.push('```css', t.css, '```', '');
  if (t.tailwind) lines.push(`Tailwind：\`${t.tailwind}\``, '');
  const equiv = t.equiv
    ? Object.entries(t.equiv)
        .map(([k, v]) => `${FW_LABELS[k] || k}：${v ? `\`${v}\`` : '无对应'}`)
        .join(' · ')
    : '';
  if (equiv) lines.push(`- **框架**：${equiv}`);

  for (const cf of t.confusedWith || []) {
    const other = data.terms.find((x) => x.id === cf.id);
    lines.push(`- **易混**：${other ? other.zh || other.canonical : cf.id}（\`${cf.id}\`）— ${cf.note}`);
  }
  if (t.notFor) lines.push(`- **慎用**：${t.notFor}`);
  if ((t.confusedWith || []).length || t.notFor) lines.push('');
  return lines.join('\n');
}

export function buildReferences(data) {
  mkdirSync(REFS, { recursive: true });
  const written = [];

  for (const [key, meta] of Object.entries(data.categories)) {
    const terms = data.terms.filter((t) => t.category === key);
    const md = [
      `# ${meta.label}（\`${key}\`）`,
      '',
      `> ${meta.desc}`,
      `> 共 ${terms.length} 条。由 \`data/terms.json\` 生成，请勿手改本文件。`,
      '',
      ...terms.map((t) => termBlock(data, t)),
    ].join('\n');
    const file = join(REFS, `${key}.md`);
    writeFileSync(file, md);
    written.push(file);
  }

  // 紧凑索引：让 agent 先用一行扫描，再按需读分类文件
  const index = [
    '# 索引（一行一条）',
    '',
    '> 由 `data/terms.json` 生成。查词优先用 CLI `ui-vocab <词>`，需要上下文时再读分类文件。',
    '',
  ];
  for (const [key, meta] of Object.entries(data.categories)) {
    index.push(`## ${meta.label} — \`references/${key}.md\``, '');
    for (const t of data.terms.filter((x) => x.category === key)) {
      index.push(`- **${t.zh || t.canonical}** ${t.canonical} — ${t.oneLine}`);
    }
    index.push('');
  }
  const idxFile = join(REFS, 'index.md');
  writeFileSync(idxFile, index.join('\n'));
  written.push(idxFile);

  return written;
}

const previewable = (t) =>
  ['effect', 'typography'].includes(t.category) &&
  t.css &&
  !t.css.includes('@') &&
  !t.css.includes('/*') &&
  !t.css.includes('`');

export function buildDemo(data) {
  mkdirSync(DEMO, { recursive: true });
  const visual = data.terms.filter(previewable);
  const base =
    'position: relative; z-index: 1; min-height: 96px; display: grid; place-items: center; padding: 12px; border-radius: 10px; font-size: 15px;';
  const DARK = /#0b0b12|#111\b|black|rgb\(0 0 0 \/ 0\.[5-9]/i;
  const styles = visual
    .map((t) => {
      const dark = DARK.test(t.css) || ['aurora-glow', 'mesh-gradient', 'spotlight-hover', 'gradient-border'].includes(t.id);
      return `.p-${t.id} { ${base} color: ${dark ? '#fff' : '#111'}; }\n.p-${t.id} { ${t.css} }`;
    })
    .join('\n');

  const sections = Object.entries(data.categories)
    .map(([key, meta]) => {
      const terms = visual.filter((t) => t.category === key);
      if (!terms.length) return '';
      const cards = terms
        .map(
          (t) => `      <article class="card">
        <div class="stage"><div class="deco">Aa 背面</div><div class="p-${t.id}">${t.category === 'typography' ? 'Aa 0123 排版示例：这一段文字用来观察行宽、截断、字距与换行平衡的实际效果，长度足够让限制行数的效果显形。' : 'Aa 示例 123'}</div></div>
        <h3>${t.zh || t.canonical}<small>${t.canonical}</small></h3>
        <p>${t.oneLine}</p>
        <code>${(t.aliases || []).slice(0, 4).join(' · ')}</code>
      </article>`
        )
        .join('\n');
      return `  <h2>${meta.label} <small>${terms.length}</small></h2>\n  <section class="grid">\n${cards}\n  </section>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ui-vocab 效果预览</title>
<style>
  :root { --line: rgb(0 0 0 / .08); }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 32px; font: 15px/1.6 -apple-system, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif; color: #111; background: #fafafa; }
  header h1 { font-size: 22px; margin: 0 0 4px; }
  header p { margin: 0 0 28px; color: #6b7280; font-size: 13px; }
  h2 { font-size: 15px; margin: 32px 0 12px; color: #6b7280; font-weight: 600; }
  h2 small { font-weight: 400; opacity: .6; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
  .card { background: #fff; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; display: flex; flex-direction: column; }
  .stage { position: relative; padding: 16px; background: linear-gradient(135deg, #fef3c7, #e0e7ff 48%, #d1fae5); }
  .deco { position: absolute; inset: 16px; display: grid; place-items: center; font: 800 44px/1 -apple-system, system-ui, sans-serif; color: rgb(15 23 42 / .16); letter-spacing: -0.02em; pointer-events: none; }
  .card h3 { margin: 12px 12px 0; font-size: 14px; }
  .card h3 small { display: block; font-weight: 400; font-size: 11px; color: #9ca3af; }
  .card p { margin: 6px 12px 0; font-size: 12px; color: #4b5563; }
  .card code { margin: 8px 12px 12px; font-size: 11px; color: #9ca3af; }
</style>
<style>
${styles}
</style>
</head>
<body>
<header>
  <h1>ui-vocab 效果预览</h1>
  <p>由 <code>npm run build</code> 从 data/terms.json 生成。每张卡背景下有「Aa 背面」文案，用于观察半透明与模糊是否成立。共 ${visual.length} 条可视效果。</p>
</header>
${sections}
</body>
</html>
`;
  const file = join(DEMO, 'index.html');
  writeFileSync(file, html);
  return file;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const data = loadData();
  const refs = buildReferences(data);
  const demo = buildDemo(data);
  console.log(`generated ${refs.length} reference files`);
  console.log(`generated ${demo}`);
}
