# ui-vocab

> **说出效果名，拿到代码。** 把"那种糊糊的、后面透出来的块"翻译成 `glassmorphism` + `backdrop-filter: blur(12px)`。

做 vibe coding 时最常卡的不是写不出代码，而是**说不出要什么**。这个仓库给 agent（和你自己）一份**以中文口语为入口**的前端术语反查表：60+ 条词条，每条都有规范名、中英别名、CSS、Tailwind、易混辨析、慎用条件。

```bash
$ ui-vocab 磨砂玻璃
玻璃拟态  Glassmorphism                        [质感 / 效果]
  半透明面板 + 背景模糊，让下层内容透出来但看不清细节。
  别名  磨砂玻璃 · 毛玻璃 · 半透明模糊 · 磨砂卡片 · frosted glass · 亚克力
  CSS   background: rgb(255 255 255 / 0.6); backdrop-filter: blur(12px) saturate(180%); …
  TW    bg-white/60 backdrop-blur-md backdrop-saturate-150 border border-white/25 shadow-lg
  易混  半透明填充 — 只有半透明没有模糊，下层内容清晰可读
  易混  拟态 / 软拟物 — 靠内外双向阴影做出凸起，不是模糊
  慎用  纯色/深色背景上几乎不可见；每层都在采样背景，叠多层会掉帧
```

## 它解决三个不同的卡点

| 卡点 | 表现 | 机制 |
|---|---|---|
| **A. 说不出词** | "那种…有点透明、后面糊糊的块" | SKILL.md 里的**五步追问协议**：元素 → 层级 → 边界 → 质感 → 动效，每步给候选让用户点选 |
| **B. 说得出模糊词** | "磨砂""发光描边""斑马纹" | **中文别名 → 规范名 → 代码** 映射 + CLI 模糊检索 |
| **C. 说反了** | 你以为叫 popup，其实是 `modal-dialog` / `popover` / `sheet` / `drawer` | 每条词条的 `confusedWith` + `notFor`，专治"名字对、理解错" |

只做词典的项目只覆盖 B，而 A 和 C 才是"指令不精准"的真正来源。

## 安装

### 作为 agent skill（推荐）

```bash
git clone <this-repo> ~/code/ui-vocab
~/code/ui-vocab/install.sh          # 软链到 ~/.agents/skills/ui-vocab
```

之后 agent 会在你说"这个效果叫什么"时自动加载它；也可以 `/skill:ui-vocab 磨砂` 强制调用。

### 作为命令行工具

```bash
cd ui-vocab
npm link          # 全局可用 ui-vocab 命令（零依赖，纯 Node ≥18）
```

### 只想看效果长什么样

```bash
npm run open      # 打开 demo/index.html：所有视觉效果的真实渲染
```

## 用法

```bash
ui-vocab 磨砂玻璃                  # 中英混搜，口语也能搜
ui-vocab "从下面滑上来的"           # 整句描述
ui-vocab 渐隐 --limit=3            # 控制条数
ui-vocab glass --json              # 给 agent 用的机器可读输出（含 css/tailwind）
ui-vocab show conic-border         # 单条完整词条
ui-vocab list effect               # 浏览某个分类
ui-vocab check                     # 校验词库（别名冲突、悬空引用）
ui-vocab build                     # 由 data/terms.json 重建 references/ 与 demo/
```

给 agent 的典型用法：

```
帮我做成 ui-vocab 里的 glassmorphism，但描边用 hairline-border
```

## 词库覆盖（61 条）

| 分类 | 条数 | 例子 |
|---|---|---|
| `effect` 质感/效果 | 15 | glassmorphism、neumorphism、aurora-glow、noise-texture、conic-border、masked-fade、layered-shadow |
| `component` 组件/模式 | 18 | popover、tooltip、hovercard、modal-dialog、drawer、sheet、toast、banner、chip、segmented-control、spotlight-tour |
| `layout` 布局 | 8 | bento-grid、masonry、sticky-header、split-view、inset-sidebar、scroll-snap-carousel、full-bleed |
| `typography` 排版 | 6 | eyebrow、tabular-nums、line-clamp、text-balance、measure、tracking |
| `motion` 动效 | 9 | stagger、spring、ease-out-enter、origin-aware、shared-element、layout-animation、rubber-banding |
| `state` 状态 | 5 | skeleton、shimmer、focus-visible、disabled、optimistic-update |

完整索引：`references/index.md`（一行一条）。分类详情：`references/{category}.md`。

## 加一条自己的词（这是它越用越准的关键）

```bash
$EDITOR data/terms.json     # 追加一条，字段见 data/schema.md
npm run verify              # check + build + test
npm run open                # 看它在 demo 里的真实渲染
```

规则只有两条：

1. **`canonical` 由你拍板**，不要发明行业名；
2. **你真实说错过的词进 `aliases`**——"弹框"→`modal-dialog` 这种映射比任何标准词表都有用，因为它记录的是你的语言。

## 结构

```
ui-vocab/
├── SKILL.md              # agent 入口：查词顺序 + 追问协议 + 登记规则
├── data/
│   ├── terms.json        # 唯一数据源（61 条词条）
│   └── schema.md         # 字段规则
├── references/           # 由 terms.json 生成，供 agent 按需读
│   ├── index.md          # 紧凑索引
│   └── effect.md … state.md
├── bin/
│   ├── ui-vocab.mjs      # CLI（search / show / list / build / check / open）
│   └── check.mjs         # 词库校验
├── lib/                  # 加载、模糊匹配、终端渲染、构建
├── demo/index.html       # 可视化预览（由 terms.json 生成）
└── test/                 # 检索行为回归测试
```

## 与生态里现有 skill 的关系

这个项目不是第一个做"反向查询"的，但它是第一个**以中文口语为入口 + 给可执行代码**的。对比见 `docs/DESIGN.md`，摘要：

| | 中文别名 | 给代码 | 可检索 CLI | 可视化 | 自增长 |
|---|---|---|---|---|---|
| `emilkowalski/skills@animation-vocabulary` | ✗ | ✗ | ✗ | ✗ | ✗ |
| `0xposed/skills@interface-vocabulary` | ✗ | ✗ | ✗ | ✗ | ✗ |
| `bklit-ui@bklit-ui-vocabulary`（仅图表） | ✗ | 仅组件 prop | ✗ | ✗ | ✗ |
| `anthropics/skills@frontend-design`（画质提升，非命名） | ✗ | ✗ | ✗ | ✗ | ✗ |
| **ui-vocab** | **✓** | **✓ CSS/TW** | **✓** | **✓** | **✓** |

## Roadmap

- [ ] `ui-vocab add` 交互式登记（问答式生成词条）
- [ ] 拼音检索（`moshai` → 磨砂）
- [ ] 每条词条配静态截图，便于贴到 PR/issue
- [ ] 框架映射层（Vue/React 组件库：shadcn / Ant Design / Element Plus 对应名）
- [ ] 反查：贴一张图 → 五维拆解 → 给出候选术语

## License

MIT
