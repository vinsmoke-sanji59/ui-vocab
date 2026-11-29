# 排版（`typography`）

> 字体度量与文字处理
> 共 6 条。由 `data/terms.json` 生成，请勿手改本文件。

### 引题小字 — Eyebrow / overline

`eyebrow` · 别名：标题上方小字 · 上标小字 · kicker · overline · 小标签文字

标题上方那行小号、大写、加字距的文字，用来分类。

```css
font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6b7280;
```

Tailwind：`text-[11px] font-semibold uppercase tracking-[0.08em] text-neutral-500`

- **易混**：徽标 / 状态标签（`badge`）— 徽标有底色，引题是纯文字
- **慎用**：中文没有大写，text-transform 无效，要用字重 + 字距 + 颜色区分；应用界面里每张卡片都加引题会变成“AI 味”重灾区。

### 等宽数字 — Tabular figures

`tabular-nums` · 别名：数字对齐 · 表格数字 · 等宽数字字体 · 金额不跳动 · tnum

让每个数字占同样宽度，表格和跳动计数不会左右抖。

```css
font-variant-numeric: tabular-nums;
```

Tailwind：`tabular-nums`

- **慎用**：大标题数字用 tabular 会显得松散，正文数字也用 proportional 更耐看。

### 多行截断 — Line clamp

`line-clamp` · 别名：限制行数 · 省略号截断 · 两行截断 · 文字折叠 · -webkit-line-clamp

限制显示行数，超出部分加省略号。

```css
display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
```

Tailwind：`line-clamp-2`

- **易混**：边缘渐隐（`masked-fade`）— 渐隐隐藏是淡出，不是省略号
- **慎用**：截断后用户可能永远看不到全文，重要内容要配展开；截断在 flex 子项里需要 min-width: 0。

### 换行平衡 — Text balance / pretty

`text-balance` · 别名：标题不断成孤字 · 避免最后一行只有一个词 · bwidow 控制 · text-wrap

让浏览器均衡分配各行长度，标题不会最后一行只剩一个词。

```css
text-wrap: balance;
```

Tailwind：`text-balance / text-pretty`

- **慎用**：balance 只对短文本（≤6 行）有效且开销略大，长正文改用 text-wrap: pretty。

### 行宽 / 最佳行长 — Measure (line length)

`measure` · 别名：每行字符数 · 行太长不好读 · 阅读列宽 · 65ch

正文单行 45～75 字符（约 65ch）最易读。

```css
max-width: 65ch;
```

Tailwind：`max-w-[65ch]`

- **易混**：列表详情分栏（`split-view`）— 列宽是排版度量，分栏是布局
- **慎用**：表格、代码、数据面板不受此约束。

### 字距 — Tracking (letter-spacing)

`tracking` · 别名：字母间距 · 字间距 · 字距收紧 · letter-spacing

大字号收紧、小字号放大写字母时放宽，是排版的基本手感。

```css
font-size: 18px; letter-spacing: -0.02em;
```

Tailwind：`text-xl tracking-tight`

- **慎用**：中文不要随意加 tracking，汉字间距变化会破坏字面率；只有全大写小字才需要 +0.06em 左右的正字距。
