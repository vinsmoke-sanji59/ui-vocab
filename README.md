# ui-vocab

[中文](./README.md) · [English](./README.en.md)

![license](https://img.shields.io/badge/license-MIT-blue)
![node](https://img.shields.io/badge/node-%E2%89%A518-brightgreen)
![tests](https://img.shields.io/badge/tests-13%20passing-green)
![terms](https://img.shields.io/badge/terms-61-orange)

> **说出效果名，拿到代码。** 把"那种糊糊的、后面透出来的块"翻译成 `glassmorphism` + `backdrop-filter: blur(12px)`。

做 vibe coding 时最常卡的不是写不出代码，而是**说不出要什么**。这个仓库给 agent（和你自己）一份**以中文口语为入口**的前端术语反查表：61 条词条，每条都有规范名、中英别名、CSS、Tailwind、易混辨析、慎用条件。

![效果预览](./assets/demo.png)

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
| **A. 说不出词** | "那种…有点透明、后面糊糊的块" | `SKILL.md` 里的**五步追问协议**：元素 → 层级 → 边界 → 质感 → 动效，每步给候选让你点选 |
| **B. 说得出模糊词** | "磨砂""发光描边""斑马纹""mosha" | **别名 / 拼音 → 规范名 → 代码** 映射 + CLI 模糊检索 |
| **C. 说反了** | 你以为叫 popup，其实是 `modal-dialog` / `popover` / `sheet` / `drawer` | 每条词条的 `confusedWith` + `notFor`，专治"名字对、理解错" |

只做词典的项目只覆盖 B，而 A 和 C 才是"指令不精准"的真正来源。

## 安装

**不需要自己 clone 维护源码**——下面三种都是在线安装/在线运行；`git clone` 只在你**想改词库**或本地开发时才需要。

| 方式 | 命令 | 适合 |
|---|---|---|
| agent skill | `npx skills add vinsmoke-sanji59/ui-vocab` | 大多数情况，装一次长期用 |
| Pi 包（版本化） | `pi install git:github.com/vinsmoke-sanji59/ui-vocab@v0.2.2` | 用 pi 且想锁定版本 |
| 临时试一次 | `npx skills use vinsmoke-sanji59/ui-vocab` | 只想看看它怎么回答 |
| 直接跑 CLI | `npx -y github:vinsmoke-sanji59/ui-vocab mosha` | 不想安装，随用随走 |
| 改词库 / 开发 | `git clone …` + `install.sh` | 要往词库加自己的词 |

### 1. 作为 agent skill（推荐）

```bash
npx skills add vinsmoke-sanji59/ui-vocab
```

装到项目的 `.agents/skills/ui-vocab`，Codex / Cursor / Gemini CLI / Kimi / Pi 等通用，Claude Code 自动软链。想全局装加 `-g`。

也可以用脚本软链到用户级目录：

```bash
git clone git@github.com:vinsmoke-sanji59/ui-vocab.git ~/code/ui-vocab
~/code/ui-vocab/install.sh                 # → ~/.agents/skills/ui-vocab
~/code/ui-vocab/install.sh --with-cli      # 顺便把 ui-vocab 命令链到 /usr/local/bin
```

装好后 agent 会在你说"这个效果叫什么"时自动加载；也可以强制调用：`/skill:ui-vocab 磨砂`。

> 两种 skill 安装方式**二选一**：同时用会让系统提示里出现两条同名 skill。

### 2. 作为命令行工具

```bash
git clone git@github.com:vinsmoke-sanji59/ui-vocab.git ~/code/ui-vocab
cd ~/code/ui-vocab && npm link     # 全局可用 ui-vocab 命令
```

### 3. 只想看效果长什么样

```bash
npm run open      # 打开 demo/index.html：20 个可视效果的真实渲染
```

**环境要求**：Node ≥ 18，零运行时依赖。只有重新生成拼音表（`npm run build:pinyin`）需要 `python3` + `pypinyin`。

## 用法

```bash
ui-vocab 磨砂玻璃                   # 中英混搜，口语也能搜
ui-vocab "从下面滑上来的"            # 整句描述
ui-vocab mosha                     # 拼音（全拼 / 首字母 / 音节前缀都行）
ui-vocab msbl                      # 磨砂玻璃
ui-vocab "整句描述" --fuzzy         # 整句拿低置信候选（默认关闭：宁可空手，不错配）
ui-vocab glass --json              # 机器可读输出（含 css / tailwind / equiv），给 agent 用
ui-vocab show conic-border         # 单条完整词条
ui-vocab list effect               # 浏览某个分类
ui-vocab fw shadcn                 # shadcn/ui 里对应哪些组件
ui-vocab show sheet --fw=antd      # 只看某个框架的对应
ui-vocab alias modal-dialog 弹框    # 给已有词条加一个说法（最常见的维护动作）
ui-vocab add                       # 交互式登记新词条
ui-vocab add --from-file=draft.json # 批量登记（agent 用这个）
ui-vocab check                     # 校验词库：别名冲突 / 悬空引用 / 拼音覆盖
ui-vocab build                     # 由 data/terms.json 重建 references/ 与 demo/
```

不想安装也能用（npm 会临时拉取仓库，用完不留在本地）：

```bash
npx -y github:vinsmoke-sanji59/ui-vocab mosha
npx -y github:vinsmoke-sanji59/ui-vocab "从下面滑上来的" --limit=2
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

## 三种检索命中同一件事

```bash
$ ui-vocab 磨砂         # 中文口语
$ ui-vocab mosha       # 拼音
$ ui-vocab glass       # 英文
→ 都是 玻璃拟态 / Glassmorphism
```

拼音表（`data/pinyin.json`，736 字、9KB）由词库自动生成，支持多音字：`tanchuang` 能命中「弹窗」，因为 `弹 = dan|tan`。

## 能问多模糊？（实测，不是感觉）

拿 20 条"写代码时真实会说的话"跑了一遍：

| 问法 | 例子 | 结果 |
|---|---|---|
| **关键词 2–6 字** | `磨砂` `吸顶` `扫光` `从右边滑出来` | 准，一条命中（严格匹配 + 拼音） |
| **整句但含词库别名** | `我要一个从右边滑出来的编辑面板` | 准（别名包含层直接命中 `drawer`） |
| **自由整句** | `那个卡片鼠标移上去有一圈光跟着走` | 默认**空手**；加 `--fuzzy` 后 top1 89% / top3 94% |

> 中文关键词命中率高是因为中文命中走子串匹配（`磨砂` → `磨砂玻璃`）；英文走词首对齐（`glass` 不再命中 `sta-gg-er`）。

### 为什么整句默认空手

因为整句模糊匹配在"**真的没有答案**"时会编。实测：

```bash
$ ui-vocab 量子纠缠布局 --fuzzy
bento-grid（0.23）  masonry（0.23）  split-view（0.23）  layout-animation（0.23）
```

分数全是噪声。**一个错的术语会静默污染后面所有代码**，比"查不到"糟得多。

所以策略是分层的：

1. **CLI 只吃关键词**，命中就给高置信结果；
2. **整句交给 agent**：`references/index.md` 只有 61 行（7KB），读一遍做语义匹配是模型的本职；
3. 想拿候选再加 `--fuzzy`，但结果必须当作**待确认**。

### 三条用法原则

```bash
# ① 先命名，再写 prompt（比事后描述准一个数量级）
ui-vocab 磨砂            # 定名 glassmorphism
「用 glassmorphism，描边改成 hairline-border」

# ② 能拆成 2–4 字就拆（关键词 > 整句）
ui-vocab 吸顶            # 而不是「上面那个导航滚动的时候会粘住」

# ③ 整句就让 agent 去查，或者拿候选自选
ui-vocab "卡片能横着滑一张一张停住" --fuzzy
```

### 已知边界

- **词库外的概念查不到**：`zebra striping`（表格隔行变色）故意没收录，会明确返回"没有匹配"，不会硬凑。
- **字面重叠太少的说法会失手**：`那个卡片鼠标移上去有一圈光跟着走` 应给 `spotlight-hover`，实测空手（词库别名是"鼠标聚光/跟随动效/光斑悬停"）。

处理方式就是让它长大——**它的准度取决于你的说法有没有被记录过，不是靠算法猜**：

```bash
ui-vocab alias spotlight-hover "有一圈光跟着鼠标走"
ui-vocab "有一圈光跟着鼠标走"     # 下次就命中
```

## 框架映射（29 条）

组件类词条带 `equiv`：`原生` / `shadcn/ui` / `Ant Design` / `Element Plus`（分别覆盖 13 / 21 / 21 / 20 条），写 `null` 就是该框架没有对应。

```bash
$ ui-vocab fw shadcn
shadcn/ui (21 条有对应)
  浮层 / 锚定面板  Popover          #popover
  模态弹窗         Dialog           #modal-dialog
  侧边抽屉         Sheet            #drawer
  …
```

只在**组件粒度**做映射，不写框架内部 API（`placement` 这类放进值里作为必要注解），避免变成一套框架文档。

## 加一条自己词（这是它越用越准的关键）

```bash
ui-vocab alias modal-dialog 弹框   # ① 只是多了个说法（最常见）
ui-vocab add                      # ② 新概念，交互式问答
npm run build:pinyin               # ③ 新词有新汉字时补拼音（需 python3 + pypinyin）
npm run verify                    # check + build + test
npm run open                      # 看它在 demo 里的真实渲染
```

规则只有两条：

1. **`canonical` 由你拍板**，不要发明行业名；
2. **你真实说错过的词进 `aliases`**——"弹框"→`modal-dialog` 这种映射比任何标准词表都有用，因为它记录的是你的语言。

字段规则见 `data/schema.md`。

## 结构

```
ui-vocab/
├── SKILL.md              # agent 入口：查词顺序 + 追问协议 + 登记规则
├── data/
│   ├── terms.json        # 唯一数据源（61 条词条 / 29 条带框架映射）
│   ├── pinyin.json       # 736 字的无调拼音（多音字用 | 分隔）
│   └── schema.md         # 字段规则
├── references/           # 由 terms.json 生成，供 agent 按需读
│   ├── index.md          # 紧凑索引
│   └── effect.md … state.md
├── bin/
│   ├── ui-vocab.mjs      # CLI（search / show / list / fw / add / alias / build / check / open）
│   ├── add.mjs           # 交互式登记 + 草稿校验（纯函数，可测）
│   └── check.mjs         # 词库校验
├── lib/                  # 加载、模糊匹配、拼音、终端渲染、构建
├── scripts/build-pinyin.mjs  # 从词库汉字生成拼音表
├── demo/index.html       # 可视化预览（由 terms.json 生成）
├── evals/evals.json      # 12 条 skill 行为评测用例
└── test/                 # 13 条回归测试（检索 / 拼音 / 登记校验 / 框架映射）
```

## 与生态里现有 skill 的关系

这个项目不是第一个做"反向查询"的，但它是第一个**以中文口语为入口 + 给可执行代码 + 可检索**的。逐条对比见 `docs/DESIGN.md`，摘要：

| | 中文别名 | 拼音 | 给代码 | 可检索 CLI | 可视化 | 框架映射 | 自增长 |
|---|---|---|---|---|---|---|---|
| `emilkowalski/skills@animation-vocabulary`（仅动效） | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `0xposed/skills@interface-vocabulary` | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `bklit/bklit-ui@bklit-ui-vocabulary`（仅图表） | ✗ | ✗ | 仅组件 prop | ✗ | ✗ | 自家组件 | ✗ |
| `bomajosiah/skills@ui-vocabulary` | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `anthropics/skills@frontend-design`（画质提升，非命名） | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| **ui-vocab** | **✓** | **✓** | **✓ CSS/TW** | **✓** | **✓** | **✓** | **✓** |

## 致谢

- 反向查询的交互格式（术语前置 + 一句定义 + 易混对比）最早由 Emil Kowalski 的 [animation-vocabulary](https://github.com/emilkowalski/skills) 验证有效；
- 词条结构里的 `confusedWith` / 静默边界思路参考了 [bklit-ui vocabulary](https://skills.sh/bklit/bklit-ui) 的 glossary 与 evals 组织方式；
- 拼音表由 [pypinyin](https://github.com/mozillazg/python-pinyin) 生成（仅生成时依赖）。

## 参与贡献

欢迎补词条，尤其是**你真实说错过的说法**：

1. Fork → `npm i` 都不需要（零依赖），直接改 `data/terms.json`；
2. `npm run add`（交互式）或 `node bin/ui-vocab.mjs alias <id> <别名>`；
3. `npm run verify`（check + build + test）必须全绿；
4. PR 里贴一张 `npm run open` 的效果截图，或说明为什么没有视觉效果。

## Roadmap

- [x] `ui-vocab add` 交互式登记 + `alias` 快速加别名
- [x] 拼音检索（`mosha` / `msbl` / `tanchuang` 多音字）
- [x] 框架映射层（原生 / shadcn / Ant Design / Element Plus）
- [ ] 每条词条配静态截图，便于贴到 PR/issue
- [ ] 反查：贴一张图 → 五维拆解 → 给出候选术语
- [ ] 更多框架（MUI / Chakra / Vant）

## License

MIT
