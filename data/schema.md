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

## 字段规则

| 字段 | 规则 |
|---|---|
| `id` | 只用小写字母、数字、`-`；`id` 一旦发布不要改（对外的稳定引用） |
| `zh` | 短名，不是描述；描述放 `oneLine`。超过 10 字 `check` 会警告 |
| `aliases` | **把用户真实说过的错词也收进来**（"弹框" → modal-dialog）。同一别名只能属于一个词条，否则 `check` 警告 |
| `oneLine` | 一句话，不出现"用于…场景"这种废话；能被自己复述出来 |
| `css` | 独立可粘贴的最小片段；需要 JS/伪元素的要在片段里写清 |
| `confusedWith` | 至少 1 条（除非真的没有近亲）；`note` 写**差异点**而不是重复定义 |
| `notFor` | 写"什么时候别用 / 什么时候会坏"，不写"注意性能"这类空话 |

## 新增一条的最短流程

```bash
$EDITOR data/terms.json      # 追加一条
npm run check                # 字段/别名/悬空引用
npm run build                # 重建 references/ 与 demo/
npm run open                 # 看它长什么样
```

新增分类时才需要改 `categories`，一般分类够用。
