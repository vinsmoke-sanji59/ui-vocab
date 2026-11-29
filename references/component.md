# 组件 / 模式（`component`）

> 弹层、浮层、输入、导航、反馈等界面构件
> 共 18 条。由 `data/terms.json` 生成，请勿手改本文件。

### 浮层 / 锚定面板 — Popover

`popover` · 别名：气泡卡片 · 浮层 · 下拉面板 · 小浮窗 · 锚定弹层 · 弹出面板 · popup panel · 下拉浮层 · 层叠面板

锚定在触发元素旁的非模态浮层，里面可以放链接和控件。

```css
position: absolute; inset-inline-start: 0; top: calc(100% + 8px); z-index: 50; border-radius: 12px; background: #fff; border: 1px solid rgb(0 0 0 / 0.08); box-shadow: 0 8px 24px rgb(0 0 0 / 0.12); padding: 12px;
```

Tailwind：`absolute left-0 top-[calc(100%+8px)] z-50 rounded-xl border border-black/8 bg-white p-3 shadow-xl`

- **框架**：原生：`[popover] 属性（Popover API）` · shadcn/ui：`Popover` · Ant Design：`Popover` · Element Plus：`el-popover`
- **易混**：提示气泡（`tooltip`）— tooltip 纯文本、不可交互、hover 触发
- **易混**：悬浮预览卡（`hovercard`）— hovercard 也是 hover 触发但内容可交互
- **易混**：模态弹窗（`modal-dialog`）— 弹窗拦截整页交互，浮层不拦截
- **慎用**：在 overflow:hidden 祖先里会被裁掉；贴近视口边缘要翻转到另一侧，天然绝对定位做不到。

### 提示气泡 — Tooltip

`tooltip` · 别名：悬浮提示 · 文字提示 · 小提示框 · hover 提示 · title 提示

悬停/聚焦时出现的纯文本提示，不可交互，不放链接和按钮。

```css
position: absolute; z-index: 60; padding: 4px 8px; border-radius: 6px; background: rgb(17 17 17 / 0.92); color: #fff; font-size: 12px; white-space: nowrap;
```

Tailwind：`absolute z-60 rounded-md bg-neutral-900/92 px-2 py-1 text-xs text-white whitespace-nowrap`

- **框架**：原生：`title 属性（样式不可控）` · shadcn/ui：`Tooltip` · Ant Design：`Tooltip` · Element Plus：`el-tooltip`
- **易混**：浮层 / 锚定面板（`popover`）— 浮层可交互、常驻，点开才出现
- **易混**：说明气泡（`info-tip`）— 带 ⓘ 按钮点开解释的叫 info tip / toggletip
- **慎用**：移动端没有 hover，必须有替代；不要把重要信息只放 tooltip 里（触屏用户永远看不到）。

### 说明气泡 — Info tip / toggletip

`info-tip` · 别名：i 图标点开解释 · 帮助提示 · 问号提示 · 上下文帮助 · toggletip

一个 ⓘ 按钮，点击/聚焦打开一小段解释，不是 hover 的 tooltip。

```css
button[aria-expanded] + [role=tooltip] { position: absolute; max-width: 240px; padding: 8px 10px; border-radius: 8px; background: #fff; border: 1px solid rgb(0 0 0 / 0.1); box-shadow: 0 4px 16px rgb(0 0 0 / 0.12); font-size: 12px; }
```

Tailwind：`absolute max-w-60 rounded-lg border border-black/10 bg-white px-2.5 py-2 text-xs shadow-lg`

- **框架**：原生：`[popover] 手动触发` · shadcn/ui：`Tooltip（手动触发）` · Ant Design：`Popover` · Element Plus：`el-popover`
- **易混**：提示气泡（`tooltip`）— tooltip 纯 hover，触屏不可达
- **慎用**：它说明的是“术语/格式不直观”的东西；用来解释显而易见的按钮就是噪声。

### 悬浮预览卡 — Hover card

`hovercard` · 别名：悬停卡片 · 预览浮卡 · 头像悬停卡 · profile card

悬停触发的浮层，但内容可交互（可以点进去），和 tooltip 不是一类。

```css
position: absolute; z-index: 50; width: 280px; padding: 12px; border-radius: 12px; background: #fff; box-shadow: 0 12px 32px rgb(0 0 0 / 0.16);
```

Tailwind：`absolute z-50 w-70 rounded-xl bg-white p-3 shadow-2xl`

- **框架**：原生：无对应 · shadcn/ui：`HoverCard` · Ant Design：无对应 · Element Plus：无对应
- **易混**：提示气泡（`tooltip`）— tooltip 不可交互
- **易混**：浮层 / 锚定面板（`popover`）— hovercard 由悬停触发，无点击
- **慎用**：移动端不可用；需要延迟出现 + 移入浮层不消失，纯 CSS hover 很难做稳。

### 模态弹窗 — Modal dialog

`modal-dialog` · 别名：弹窗 · 模态框 · 居中对话框 · 带遮罩弹层 · 确认弹窗 · modal · popup · 弹框 · 弹出框 · 对话框 · 遮罩弹窗 · 蒙层 · modal 弹窗

居中浮在页面之上、遮罩背景、拦截其余交互，直到关闭。

```css
position: fixed; inset: 0; display: grid; place-items: center; background: rgb(0 0 0 / 0.5); backdrop-filter: blur(2px);
```

Tailwind：`fixed inset-0 grid place-items-center bg-black/50 backdrop-blur-sm`

- **框架**：原生：`<dialog> + showModal()` · shadcn/ui：`Dialog / AlertDialog` · Ant Design：`Modal` · Element Plus：`el-dialog`
- **易混**：侧边抽屉（`drawer`）— 抽屉从侧边推入，通常不完全拦截
- **易混**：底部弹层（`sheet`）— 底部弹层从下方升起，移动端常用
- **易混**：浮层 / 锚定面板（`popover`）— 浮层不遮挡整页
- **慎用**：能用内联/抽屉解决的别用弹窗；弹窗必须处理焦点陷阱、Esc、滚动锁、aria-modal，缺一样就是无障碍 bug。

### 侧边抽屉 — Drawer

`drawer` · 别名：侧滑面板 · 侧边栏弹层 · 从右边滑出 · 侧推面板 · side panel · 抽屉菜单

从视口侧边推入的面板，页面的其余部分一般仍然可见。

```css
position: fixed; inset-block: 0; inset-inline-end: 0; width: min(420px, 90vw); background: #fff; box-shadow: -8px 0 32px rgb(0 0 0 / 0.16); transform: translateX(100%); transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
```

Tailwind：`fixed inset-y-0 right-0 w-[min(420px,90vw)] bg-white shadow-2xl transition-transform duration-240`

- **框架**：原生：无对应 · shadcn/ui：`Sheet` · Ant Design：`Drawer` · Element Plus：`el-drawer`
- **易混**：底部弹层（`sheet`）— sheet 从底部升起，抽屉从侧边
- **慎用**：宽屏上从右侧推入 + 遮罩 ≈ 换个位置的弹窗，注意别和 popover 混着用。

### 底部弹层 — Bottom sheet

`sheet` · 别名：底部抽屉 · 半屏弹层 · 从下面滑上来 · action sheet · 底部卡片 · 底部弹出 · bottom card

从屏幕底部升起的面板，移动端代替弹窗和下拉菜单。

```css
position: fixed; inset-inline: 0; bottom: 0; border-radius: 16px 16px 0 0; background: #fff; padding: 16px; box-shadow: 0 -8px 32px rgb(0 0 0 / 0.16);
```

Tailwind：`fixed inset-x-0 bottom-0 rounded-t-2xl bg-white p-4 shadow-[0_-8px_32px_rgb(0_0_0/0.16)]`

- **框架**：原生：无对应 · shadcn/ui：`Drawer（direction=bottom）` · Ant Design：`Drawer placement=bottom` · Element Plus：`el-drawer direction=btt`
- **易混**：侧边抽屉（`drawer`）— 抽屉在侧边
- **易混**：模态弹窗（`modal-dialog`）— 弹窗居中并完全拦截，sheet 从底部且常可拖拽关闭
- **慎用**：桌面端从底部弹很怪，桌面用 popover/弹窗；要处理拖拽关闭与安全区（env(safe-area-inset-bottom)）。

### 命令面板 — Command palette

`command-palette` · 别名：⌘K 面板 · 快捷搜索浮层 · 全局搜索弹层 · cmdk · 命令搜索

键盘唤起的全屏搜索浮层，用来执行命令或跳转。

```css
position: fixed; inset: 0; display: grid; place-items: start center; padding-top: 12vh; background: rgb(0 0 0 / 0.4);
```

Tailwind：`fixed inset-0 grid place-items-start justify-center pt-[12vh] bg-black/40`

- **框架**：原生：无对应 · shadcn/ui：`Command（cmdk）` · Ant Design：无对应 · Element Plus：无对应
- **易混**：模态弹窗（`modal-dialog`）— 命令面板是弹窗的特定形态，核心是搜索 + 键盘导航
- **慎用**：必须实现上下键 + 回车 + Esc，只做个输入框不叫命令面板。

### 气泡确认 — Popconfirm

`popconfirm` · 别名：二次确认气泡 · 删除确认浮层 · 就地确认 · inline confirm

点删除后在原地弹出一个带确认按钮的小气泡，而不是整页弹窗。

```css
position: absolute; z-index: 60; max-width: 240px; padding: 10px 12px; border-radius: 10px; background: #fff; border: 1px solid rgb(0 0 0 / 0.08); box-shadow: 0 8px 24px rgb(0 0 0 / 0.14);
```

Tailwind：`absolute z-60 max-w-60 rounded-[10px] border border-black/8 bg-white px-3 py-2.5 shadow-xl`

- **框架**：原生：无对应 · shadcn/ui：`AlertDialog（非气泡形态）` · Ant Design：`Popconfirm` · Element Plus：`el-popconfirm`
- **易混**：模态弹窗（`modal-dialog`）— 弹窗会打断整页，适用于不可逆重操作
- **慎用**：不可逆的重操作（删账号、删库）仍应用弹窗，气泡太轻。

### 轻提示 — Toast

`toast` · 别名：消息提示 · 浮动通知 · 右上角提示 · snackbar · 操作成功提示 · 提示消息 · 顶部飘出的提示

非阻塞、自动消失的短消息，常带撤销。

```css
position: fixed; inset-block-end: 16px; inset-inline-end: 16px; z-index: 70; padding: 10px 14px; border-radius: 10px; background: #111; color: #fff; box-shadow: 0 12px 32px rgb(0 0 0 / 0.24);
```

Tailwind：`fixed bottom-4 right-4 z-70 rounded-[10px] bg-neutral-900 px-3.5 py-2.5 text-white shadow-2xl`

- **框架**：原生：无对应 · shadcn/ui：`Sonner` · Ant Design：`message / notification` · Element Plus：`ElMessage / ElNotification`
- **易混**：通栏提示条（`banner`）— banner 是常驻通栏，不自动消失
- **易混**：内联提示（`inline-alert`）— 内联提示留在页面内容里
- **慎用**：报错信息不能只靠 toast（会消失、屏幕阅读器可能漏读），要同时留在页面里；同时最多 1～3 条。

### 通栏提示条 — Banner

`banner` · 别名：全局提示条 · 顶部横幅提示 · 系统公告条 · system alert

横跨内容区的常驻提示条，用于应用级状态（只读模式、故障中）。

```css
display: flex; gap: 8px; align-items: center; padding: 8px 16px; background: #fef3c7; color: #78350f; border-bottom: 1px solid rgb(0 0 0 / 0.06);
```

Tailwind：`flex items-center gap-2 border-b border-black/6 bg-amber-100 px-4 py-2 text-amber-900`

- **框架**：原生：无对应 · shadcn/ui：`Alert` · Ant Design：`Alert banner` · Element Plus：`el-alert`
- **易混**：轻提示（`toast`）— toast 自动消失、单个操作级
- **易混**：内联提示（`inline-alert`）— 内联提示只影响它所在的那块内容
- **慎用**：常规操作反馈不要上通栏，会永久占掉一条高度。

### 内联提示 — Inline alert

`inline-alert` · 别名：页面内提示块 · 提示条 · callout · notice · 说明块

嵌在页面内容里的提示块，解释这块内容的状况。

```css
display: flex; gap: 8px; padding: 12px; border-radius: 10px; border: 1px solid rgb(239 68 68 / 0.24); background: rgb(239 68 68 / 0.08); color: #7f1d1d;
```

Tailwind：`flex gap-2 rounded-[10px] border border-red-500/24 bg-red-500/8 p-3 text-red-900`

- **框架**：原生：无对应 · shadcn/ui：`Alert` · Ant Design：`Alert` · Element Plus：`el-alert`
- **易混**：通栏提示条（`banner`）— banner 是整页级、通栏
- **慎用**：每条字段错误都塞一个 alert 会淹没表单，字段级错误用内联校验文案。

### 胶囊标签 / 筛选块 — Chip

`chip` · 别名：标签胶囊 · 筛选标签 · 多选块 · tag · pill · 滤镜标签

紧凑的、可交互或可删除的小块，用于筛选、选中或多选。

```css
display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 999px; border: 1px solid rgb(0 0 0 / 0.12); background: #fff; font-size: 12px;
```

Tailwind：`inline-flex items-center gap-1.5 h-7 rounded-full border border-black/12 bg-white px-2.5 text-xs`

- **框架**：原生：无对应 · shadcn/ui：`Badge（自写可关闭）` · Ant Design：`Tag.CheckableTag` · Element Plus：`el-tag closable`
- **易混**：徽标 / 状态标签（`badge`）— badge 只显示状态/数量，不可点不可删
- **易混**：分段控件（`segmented-control`）— 分段控件是单选互斥，chip 可多选
- **慎用**：只读状态别做成 chip，用户会试图点它。

### 徽标 / 状态标签 — Badge

`badge` · 别名：角标 · 状态标签 · 数量标记 · 小标签 · lozenge

紧邻内容的小标记，显示状态或计数，不可交互。

```css
display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 6px; background: rgb(99 102 241 / 0.12); color: #4338ca; font-size: 11px; font-weight: 500;
```

Tailwind：`inline-flex items-center h-4.5 rounded-md bg-indigo-500/12 px-1.5 text-[11px] font-medium text-indigo-700`

- **框架**：原生：无对应 · shadcn/ui：`Badge` · Ant Design：`Badge / Tag` · Element Plus：`el-badge / el-tag`
- **易混**：胶囊标签 / 筛选块（`chip`）— chip 可点可选可删
- **慎用**：用颜色区分状态时一定要带文字，纯色点对新用户无意义。

### 分段控件 — Segmented control

`segmented-control` · 别名：按钮组切换 · 分段选择器 · iOS 分段器 · tab 切换按钮 · toggle group

一排互斥按钮，选中项用一块滑块背景标出。

```css
display: inline-flex; padding: 3px; border-radius: 10px; background: rgb(0 0 0 / 0.06); gap: 2px;
```

Tailwind：`inline-flex gap-0.5 rounded-[10px] bg-black/6 p-[3px]`

- **框架**：原生：无对应 · shadcn/ui：`ToggleGroup / Tabs` · Ant Design：`Segmented` · Element Plus：`el-segmented`
- **易混**：标签页（`tabs`）— tabs 切换的是内容区，分段控件切换的是同一视图的视图模式
- **慎用**：选项超过 5 个或文字较长时改下拉；它不做多选。

### 标签页 — Tabs

`tabs` · 别名：页签切换 · 选项卡 · 标签切换 · 多标签页 · tab nav

一排互斥的标签，切换的是下方的内容区。

```css
display: flex; gap: 4px; border-bottom: 1px solid rgb(0 0 0 / 0.08); .tab[aria-selected='true'] { border-bottom: 2px solid #6366f1; }
```

Tailwind：`flex gap-1 border-b border-black/8 [&>[aria-selected=true]]:border-b-2 [&>[aria-selected=true]]:border-indigo-500`

- **框架**：原生：无对应 · shadcn/ui：`Tabs` · Ant Design：`Tabs` · Element Plus：`el-tabs`
- **易混**：分段控件（`segmented-control`）— 分段控件切换同一视图的模式，不换内容区
- **慎用**：超过 5～7 个标签改侧边导航；必须实现键盘左右键与 aria-controls，否则只是长得像 tab。

### 引导高亮 — Spotlight tour / coach mark

`spotlight-tour` · 别名：新手引导 · 压暗高亮元素 · 引导气泡 · 步骤引导 · product tour · coach mark · onboarding 遮罩

整页压暗、只留一块区域亮着，旁边配一句说明，逐步教新用户。

```css
/* 整页压暗 + 挖洞： */ overlay { position: fixed; inset: 0; background: rgb(0 0 0 / 0.55); mask-image: radial-gradient(circle at var(--x) var(--y), transparent var(--r), #000 calc(var(--r) + 1px)); }
```

Tailwind：`fixed inset-0 bg-black/55 [mask-image:radial-gradient(circle_at_var(--x)_var(--y),transparent_var(--r),#000_calc(var(--r)+1px))]`

- **框架**：原生：无对应 · shadcn/ui：无对应 · Ant Design：`Tour` · Element Plus：无对应
- **易混**：光标跟随光斑（`spotlight-hover`）— 那是卡片上的光标光斑装饰，这是真的引导流程
- **慎用**：超过 3～4 步没人看，且必须可跳过；遮罩不要真的挡住操作（要 pointer-events 放行目标元素）。

### 空状态 — Empty state

`empty-state` · 别名：暂无数据 · 空列表占位 · 没有内容提示 · zero state · 空态

没有数据时显示的引导区：说明为什么空 + 下一步做什么。

```css
display: grid; justify-items: center; gap: 12px; padding: 48px 24px; text-align: center; color: #6b7280;
```

Tailwind：`grid justify-items-center gap-3 px-6 py-12 text-center text-neutral-500`

- **框架**：原生：无对应 · shadcn/ui：无对应 · Ant Design：`Empty` · Element Plus：`el-empty`
- **易混**：骨架屏（`skeleton`）— 骨架屏是加载中，空状态是加载完确实没数据
- **慎用**：加载中显示空状态是典型 bug；筛选后为空要和“从来没数据”区分文案。
