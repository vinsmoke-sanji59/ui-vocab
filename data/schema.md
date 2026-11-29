# ui-vocab 词条字段

`data/terms.json` 是整个项目的唯一数据源：`references/`、`demo/`、CLI 全部由它生成。

```json
{
  "id": "glassmorphism",            // 必填。kebab-case，全库唯一，用作 #锚点 和 show 参数
  "category": "effect",             // 必填。effect | component | layout | typography | motion | state
  "canonical": "Glassmorphism",     // 必填。英文规范名（行业通用叫法）
  "zh": "玻璃拟态",                  // 强烈建议。中文短名，≤10 字
  "aliases": ["磨砂玻璃", "毛玻璃"],   // 强烈建议。口语/别称/常见误称，中英都可以，模糊搜索主战场
  "oneLine": "半透明面板 + 背景模糊…", // 必填。一句话说清"是什么"，不写实现
  "css": "background: …;",          // 落地片段，可多句
  "tailwind": "bg-white/60 …",      // 等价 Tailwind 类
  "confusedWith": [                  // 易混项，值最高：用户常把两件事说成一件事
    { "id": "translucent-fill", "note": "只有半透明没有模糊" }
  ],
  "notFor": "深色背景上几乎不可见…"    // 慎用/翻车条件，比定义更有价值
}
```

### 可选：框架映射 `equiv`

```json
"equiv": {
  "native":  "<dialog> + showModal()",
  "shadcn":  "Dialog / AlertDialog",
  "antd":    "Modal",
  "element": "el-dialog"
}
```

- 键只允许 `native` / `shadcn` / `antd` / `element`（`bin/check.mjs` 会报错）
- 值要么是字符串，要么是 `null`（= 该框架没有对应，比省略更诚实）
- 只写到**组件粒度**；`placement` 这类必需注解可以写进值里（`Drawer placement=bottom`）
- 效果/动效类一般不写：组件库没有 glassmorphism
- 全为 `null` 就整个删掉，别留空壳

### 拼音表 `data/pinyin.json`

```json
{ "磨": "mo", "弹": "dan|tan" }
```

- 由 `npm run build:pinyin` 从词库里的汉字生成（需 `python3` + `pypinyin`，**仅生成时依赖，运行时零依赖**）
- 值用 `|` 分隔多音字，主读音在前
- 新增词条如果引入生字，`npm run check` 和 `add` 都会提醒你重跑

## 字段规则

| 字段 | 规则 |
|---|---|
| `id` | 只用小写字母、数字、`-`；`id` 一旦发布不要改（对外的稳定引用） || `zh` | 短名，不是描述；描述放 `oneLine`。超过 10 字 `check` 会警告 |
| `aliases` | **把用户真实说过的错词也收进来**（"弹框" → modal-dialog）。同一别名只能属于一个词条，否则 `check` 警告 |
| `oneLine` | 一句话，不出现"用于…场景"这种废话；能被自己复述出来 |
| `css` | 独立可粘贴的最小片段；需要 JS/伪元素的要在片段里写清 |
| `confusedWith` | 至少 1 条（除非真的没有近亲）；`note` 写**差异点**而不是重复定义 |
| `notFor` | 写"什么时候别用 / 什么时候会坏"，不写"注意性能"这类空话 |

## 新增一条的最短流程

```bash
npm run add            # 交互式问答，写完自动 check + build
npm run check          # 字段/别名/悬空引用/拼音覆盖
npm run build          # 重建 references/ 与 demo/
npm run open           # 看它长什么样
```

批量（agent 或脚本）：`node bin/ui-vocab.mjs add --from-file=draft.json`，文件是单个词条对象或 `{ "terms": [...] }`。

只是多个说法就别新建词条，用 `node bin/ui-vocab.mjs alias <id> <别名>`。

新增分类时才需要改 `categories`，一般分类够用。
