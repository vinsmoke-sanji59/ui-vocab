# 状态（`state`）

> 交互反馈与加载/空/禁用等状态
> 共 5 条。由 `data/terms.json` 生成，请勿手改本文件。

### 骨架屏 — Skeleton screen

`skeleton` · 别名：占位加载块 · 骨架加载 · 灰块加载 · placeholder loading · 骨架图 · 加载占位 · loading placeholder

用和真实内容同形状的灰块替代白屏或转圈。

```css
background: linear-gradient(90deg, rgb(0 0 0 / 0.06) 25%, rgb(0 0 0 / 0.03) 37%, rgb(0 0 0 / 0.06) 63%); background-size: 400% 100%; border-radius: 6px; animation: shimmer 1.4s ease infinite;
```

Tailwind：`rounded-md bg-[linear-gradient(90deg,rgb(0_0_0/0.06)_25%,rgb(0_0_0/0.03)_37%,rgb(0_0_0/0.06)_63%)] bg-[length:400%_100%] animate-shimmer`

- **框架**：原生：无对应 · shadcn/ui：`Skeleton` · Ant Design：`Skeleton` · Element Plus：`el-skeleton`
- **易混**：流光 / 扫光（`shimmer`）— shimmer 是骨架屏上可选的那道扫光，不是骨架本身
- **慎用**：骨架形状和最终布局不一致会造成跳动（CLS），比白屏更糟；加载 <300ms 就别上骨架。

### 流光 / 扫光 — Shimmer

`shimmer` · 别名：扫光效果 · 高光扫过 · 加载流光 · shine effect · 光带划过

一道斜向高光在元素表面反复划过，常叠在骨架屏上。

```css
background-image: linear-gradient(105deg, transparent 40%, rgb(255 255 255 / 0.55) 50%, transparent 60%); background-size: 200% 100%; animation: sweep 1.6s linear infinite; @keyframes sweep { to { background-position: -200% 0; } }
```

Tailwind：`bg-[linear-gradient(105deg,transparent_40%,rgb(255_255_255/0.55)_50%,transparent_60%)] bg-[length:200%_100%] animate-sweep`

- **易混**：骨架屏（`skeleton`）— 骨架是形状占位，shimmer 是它上面的动画层
- **慎用**：无限循环的扫光很耗注意力，列表里几十个一起扫会晕；尊重 prefers-reduced-motion。

### 键盘焦点环 — Focus ring (`:focus-visible`)

`focus-visible` · 别名：聚焦描边 · 焦点框 · 键盘选中边框 · tab 焦点样式 · outline

只在键盘导航时出现的可见焦点框，鼠标点击不出现。

```css
:focus-visible { outline: 2px solid #6366f1; outline-offset: 2px; border-radius: inherit; }
```

Tailwind：`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`

- **框架**：原生：`:focus-visible` · shadcn/ui：`Tailwind ring-*` · Ant Design：无对应 · Element Plus：无对应
- **易混**：发丝边（`hairline-border`）— 发丝边是装饰，焦点环是可达性要求
- **慎用**：用 :focus 代替会让鼠标点击也出现边框；`outline: none` 且无替代是最常见的无障碍事故。

### 禁用态 — Disabled state

`disabled` · 别名：不可点击 · 灰掉按钮 · 禁用按钮 · 置灰

控件不可用时的视觉与语义状态：降不透明度 + 禁用指针 + aria。

```css
opacity: 0.5; cursor: not-allowed; pointer-events: none;
```

Tailwind：`opacity-50 cursor-not-allowed pointer-events-none`

- **框架**：原生：`:disabled / aria-disabled` · shadcn/ui：无对应 · Ant Design：无对应 · Element Plus：无对应
- **易混**：骨架屏（`skeleton`）— 骨架是加载中，禁用是确实不可用
- **慎用**：`pointer-events: none` 会让按钮无法被聚焦、也无法显示“为什么禁用”的提示；更好的做法是保留可聚焦 + tooltip 说明原因。

### 乐观更新 — Optimistic update

`optimistic-update` · 别名：先展示后提交 · 立刻生效再回滚 · 假乐观 UI · optimistic UI

点完立刻把结果画到界面上，请求失败再回滚并提示。

- **易混**：骨架屏（`skeleton`）— 骨架屏是等结果，乐观更新是不等
- **慎用**：不可逆、涉及钱或删除的操作别乐观；回滚时必须明确告知用户“刚才那步没成功”。
