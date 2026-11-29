# 设计决策记录

## 1. 为什么不是"再写一份 glossary"

2025 年 agent skill 生态里"反向查询"已经有成熟先例，调研结论（`skills.sh` 全量搜索）：

| Skill | 定位 | 缺什么 |
|---|---|---|
| `emilkowalski/skills@animation-vocabulary` | 动效反查，Emil Kowalski 出品，格式（术语 + 一句定义 + Close alternates）是这个品类的模板 | 只覆盖动效；英文；无实现 |
| `0xposed/skills@interface-vocabulary` | 组件 + 布局 + 动效 + 视觉效果，149 行 glossary | 英文；无实现；effect 只有 12 条且无质感细节 |
| `bklit-ui@bklit-ui-vocabulary` | 图表，274 行内联 + crosswalk + evals | 单一领域；绑定自家组件 |
| `bomajosiah/skills@ui-vocabulary` | 组件/帮助模式 + "AI 味"检测（SMELLS） | 英文；偏文案与产品模式，非视觉 |
| `omiologic/…@design-terminology` | 受控词表，服务 wireframe JSON schema | 为 schema 服务，不给人用 |
| `anthropics/skills@frontend-design`、`vercel-labs@web-design-guidelines` | 提升审美与规则 | 不做命名，是"画得更好"而非"叫得准" |
| `bergside/awesome-design-skills` | 67 套风格 skill（glassmorphism/bento/…） | 每个风格是一整套 design system，粒度太粗，回答不了"这个效果叫什么" |

**空白的四件事**：中文别名、可执行代码、可检索、可视化。本项目的全部差异都在这四点上。

## 2. 中文别名是一等公民

用户说出口的是"糊糊的""扫光""吸顶"，这些词的检索价值高于任何英文同义词表。

- `aliases` 里**优先收用户真实说过的错词**：`popup` / `弹框` → `modal-dialog`。
- 模糊匹配按字段加权：`canonical`/`zh` = 1.0、`aliases` = 0.97、`id` = 0.95，`oneLine` 命中只给 0.45 兜底。
- 多词查询按 **AND**（`磨砂 卡片` 两个词都要命中），无结果时自动退化为 **OR**，这样 `glass tailwind` 这种"术语 + 修饰词"的写法不会空手而归。
- 中英混写直接归一化（去空格、去标点、小写），中文靠子串 + Dice bigram 相似度。

## 3. 为什么每个词条必须带 CSS/Tailwind

只给名字的词典解决不了"下达指令不精准"，因为**精准的指令要包含实现约束**。`backdrop-filter` vs 半透明 `background` 的差别就是"磨砂"和"看着有点透"的差别。

代价是词条必须可验证，所以：

- `css` 要求**独立可粘贴**（需要 JS 或 `@property` 的要在片段里写全）；
- `notFor` 是强制性的"翻车条件"，比定义更有信息量；
- `demo/index.html` 由同一份 css 渲染，不改 CSS 就能自检——**词库和视觉证据不可能不同步**。

## 4. 单一数据源 + 生成物

`data/terms.json` 是唯一真值。`references/*.md`（给 agent 按需读）和 `demo/index.html`（给人看）都是生成物。

否则会出现最典型的失败模式：词库更新了，agent 读的 md 还是旧的。

`npm run check` 拦三类错误：必填字段缺失、别名跨词条冲突、`confusedWith` 悬空引用。

## 5. SKILL.md 保持薄

`SKILL.md` 只放：查词顺序（CLI → index → 分类文件）、回答格式、追问协议、登记规则。

词条内容一律不进 SKILL.md。参照 bklit 的教训：274 行内联词表每次调用都全量进上下文，词库一大就不可持续。这里 SKILL.md 约 90 行，且分类文件按需加载。

## 6. 追问协议解决 A 类卡点

词典只能解决"想得起模糊词"的人。真正说不出来的时候，需要的是**收敛对话**：

元素 → 层级 → 边界 → 质感 → 动效，每步给 2–3 个命名候选让用户点选。

选择"给候选"而不是"让用户描述"，是因为点选的成本远低于自由描述，而命名空间（popover / tooltip / hovercard / dialog / sheet / drawer）本来就只有六七个落点。

## 7. 自增长是核心机制

规则写死在 SKILL.md 里：**任务结束时遇到词库没有的词必须登记，`canonical` 由用户拍板**。

这让词库记录的是"你这个人的语言"，而不是某个设计师的规范。三个月后 `ui-vocab 那个压暗的引导` 能直接命中，靠的不是词条多，而是别名准。

## 8. 拼音是第二入口（0.2.0）

中文用户打字的第一动作常常是拼音：`mosha` 比切输入法写「磨砂」快。所以拼音不是锦上添花。

- 表由词库自动生成（`npm run build:pinyin`），只覆盖词库里出现的 736 个汉字，**9KB**；不引 20k 字的全量表，因为查询永远落在词库范围内。
- 多音字用 `dan|tan` 存多个读音，字段展开成读音组合（上限 24 个）——否则「弹窗」的 `tanchuang` 永远查不到，因为 pypinyin 默认给 `dan`。
- 四种匹配：全拼等于（1.0）、音节前缀逐步吃掉（`xiding` → `xi|ding`，0.95）、首字母前缀（`msbl`，0.82）、全拼包含（≥3 字母，0.8）。
- **刻意不做**宽泛的 bigram 模糊匹配：试过，`tanchuang` 会同时命中「暂无数据」「不等格网格」，噪音比收益大。

## 9. 英文查询必须词首对齐（0.2.0 修的真实 bug）

规范化（去空格、去标点）让词中匹配变得危险：`gg` 命中 `sta-gg-er`，`tan` 命中 `layou-t-animation`。

修法：纯英文查询走独立的 `latinScore`，按原始串切词后只认「整词」或「词首」，短于 3 个字母的查询连词首前缀都不给。中文查询仍用子串 + bigram（中文没有这个坑）。

另一条：`tab 焦点样式` 这类「中文别名里夹一个英文」的命中会被压到 0.9 以下，保证 canonical 就叫 `Tabs` 的词条排前面。

## 10. 登记动作要分级（0.2.0）

维护词库的真实阻力不是「加一条词条」，而是「用户顺口说了个新说法」。所以登记分三档：

| 场景 | 命令 | 成本 |
|---|---|---|
| 多了个说法（90%） | `ui-vocab alias <id> <别名>` | 一行 |
| 真是新概念 | `ui-vocab add`（交互式，写完自动 check + build） | 一分钟 |
| agent 批量 | `add --from-file=draft.json` | 一次调用 |

`add` 的校验是**纯函数**（`validateDraft`），所以能被测试覆盖，也能被 `--from-file` 复用；错误当场拦、警告照常放行（别名与他人重复只是警告，因为同义词本来就该多入口命中）。

交互式流程在非 TTY 时会退化成逐行读 stdin，这样管道和 agent 都能跑——试过直接 `readline` + 管道，Node 在 stdin 关闭时会留下悬挂的 promise 并静默退出。

## 11. 框架映射只到组件粒度（0.2.0）

`equiv` 只回答「这个词在 shadcn / Ant Design / Element Plus 里叫什么」，不解释它们的 API。

- 值写 `null` 表示该框架确实没有（`glassmorphism` 在组件库里不存在，这是有用的信息）。
- 只覆盖组件/布局/状态 29 条；效果与动效类不写，因为组件库层面没有对应物。
- 风险：这三家的 API 变化快，映射会过期。所以 `equiv` 是**导航**不是文档——最终以 `npx shadcn add` 后用户 `components/` 里的源码为准。

## 12. 不做的事

- **不做设计评审**：只负责命名与落地片段，避免和 `frontend-design` 类 skill 职责重叠。
- **不做到框架 API 级别**：`equiv` 只到组件名（见第 11 条）。
- **不追求词条数量**：宁可 61 条都带 CSS + 易混 + 慎用，也不要 600 条只有名字。
