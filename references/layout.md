# 布局（`layout`）

> 排布方式：网格、分栏、吸附、通栏
> 共 8 条。由 `data/terms.json` 生成，请勿手改本文件。

### 便当格布局 — Bento grid

`bento-grid` · 别名：不等格网格 · 大小格拼接 · 宫格卡片墙 · bento layout · 拼图网格 · 仪表盘网格 · 卡片矩阵

大小不一的卡片按网格对齐拼在一起的仪表盘式排布。

```css
display: grid; grid-template-columns: repeat(6, 1fr); grid-auto-rows: 120px; gap: 12px;
```

Tailwind：`grid grid-cols-6 auto-rows-[120px] gap-3`

- **框架**：原生：`CSS Grid + span` · shadcn/ui：无对应 · Ant Design：无对应 · Element Plus：无对应
- **易混**：瀑布流（`masonry`）— masonry 高度自由、不对齐行
- **慎用**：内容长度不可控时会出现大片空白；移动端必须降级成单列。

### 瀑布流 — Masonry

`masonry` · 别名：瀑布流布局 · 交错网格 · Pinterest 布局 · 高低错落列表 · 卡片墙 · 瀑布流卡片

等宽不等高的卡片按列填充，行与行不对齐。

```css
column-count: 3; column-gap: 12px; break-inside: avoid;
```

Tailwind：`columns-3 gap-3 [&>*]:break-inside-avoid`

- **框架**：原生：`CSS columns（原生 masonry 未普及）` · shadcn/ui：无对应 · Ant Design：无对应 · Element Plus：无对应
- **易混**：便当格布局（`bento-grid`）— bento 行对齐、有固定行高
- **慎用**：column 方案会改变阅读顺序（先竖后横），键盘/屏幕阅读器体验差；大数据量要虚拟化，但瀑布流虚拟化很难。

### 吸顶头部 — Sticky header

`sticky-header` · 别名：吸顶导航 · 固定头 · 滚动时固定的标题栏 · sticky nav

滚动时贴在视口顶部、滚出容器后脱离的头部。

```css
position: sticky; top: 0; z-index: 30; backdrop-filter: blur(8px); background: rgb(255 255 255 / 0.8);
```

Tailwind：`sticky top-0 z-30 bg-white/80 backdrop-blur-md`

- **框架**：原生：`position: sticky` · shadcn/ui：无对应 · Ant Design：`Affix（旧）/ Layout.Header` · Element Plus：`el-affix`
- **易混**：玻璃拟态（`glassmorphism`）— 吸顶常用玻璃质感，但那是视觉，不是布局
- **慎用**：任何祖先有 overflow:hidden/auto 都会让 sticky 失效；锚点跳转会躲在头部下面，需要 scroll-margin-top。

### 列表详情分栏 — Split view

`split-view` · 别名：左右分栏 · 双栏布局 · 主从布局 · master detail

左侧列表、右侧详情，各自独立滚动。

```css
display: grid; grid-template-columns: minmax(260px, 320px) 1fr; height: 100dvh; overflow: hidden;
```

Tailwind：`grid grid-cols-[minmax(260px,320px)_1fr] h-dvh overflow-hidden`

- **框架**：原生：`CSS Grid` · shadcn/ui：`Resizable` · Ant Design：`Splitter` · Element Plus：`el-splitter`
- **易混**：内嵌侧边栏（`inset-sidebar`）— inset sidebar 是导航侧栏，split view 是两栏同权内容
- **慎用**：窄屏必须变成“列表 → 详情”的栈式导航，两栏挤在 800px 下无法用。

### 内嵌侧边栏 — Inset sidebar

`inset-sidebar` · 别名：悬浮侧栏 · 带边距的侧边栏 · 浮起侧栏 · 圆角侧栏 · app shell

侧栏不贴边，四周留白 + 圆角，像浮在页面里的一块面板。

```css
display: grid; grid-template-columns: 260px 1fr; gap: 12px; padding: 12px; height: 100dvh;
```

Tailwind：`grid grid-cols-[260px_1fr] gap-3 p-3 h-dvh`

- **框架**：原生：无对应 · shadcn/ui：`Sidebar` · Ant Design：`Layout.Sider` · Element Plus：`el-container + el-aside`
- **易混**：列表详情分栏（`split-view`）— split view 无外层留白，边框到边
- **慎用**：多了一层 padding 后 h-dvh 容易撑出滚动条，要用 box-sizing + min-height:0 处理。

### 吸附式横滑 — Scroll-snap carousel

`scroll-snap-carousel` · 别名：卡片横滑 · 横向滚动吸附 · 左右滑动卡片 · snap 轮播 · swiper 原生版 · 横向滑动卡片 · 单手滑动的卡片列表

用原生横向滚动 + scroll-snap，不用 JS 也能一张张停靠。

```css
display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; overscroll-behavior-x: contain; scrollbar-width: none;
```

Tailwind：`flex gap-3 overflow-x-auto snap-x snap-mandatory overscroll-x-contain [scrollbar-width:none]`

- **框架**：原生：`scroll-snap-type` · shadcn/ui：`Carousel` · Ant Design：`Carousel（非 snap）` · Element Plus：`el-carousel`
- **易混**：瀑布流（`masonry`）— 瀑布流是纵向多列
- **慎用**：每个子项要 `scroll-snap-align: start` 才吸附；键盘用户需要能 tab 进子项，全屏横滑要注意焦点顺序。

### 通栏 / 全出血 — Full-bleed

`full-bleed` · 别名：突破容器宽度 · 通栏图 · 撑满屏宽的内容 · edge to edge

让某块内容突破居中容器的最大宽度，直接顶到视口两边。

```css
width: 100vw; margin-inline: calc(50% - 50vw);
```

Tailwind：`w-screen mx-[calc(50%-50vw)]`

- **框架**：原生：`Grid full-bleed 列 / margin-inline` · shadcn/ui：无对应 · Ant Design：无对应 · Element Plus：无对应
- **易混**：列表详情分栏（`split-view`）— 无关但常被混着描述
- **慎用**：100vw 会把滚动条宽度算进去导致横向溢出，优先 `width:100%; margin-inline: calc(50% - 50cqw)` 或用 grid 的 full-bleed 列。

### 容器查询 — Container query

`container-query` · 别名：按父容器宽度响应 · 组件级响应式 · 不像媒体查询那样按屏宽

按父容器宽度而非视口宽度切换样式，组件可以放到任何位置。

```css
.card-wrap { container-type: inline-size; } @container (min-width: 480px) { .card { grid-template-columns: 80px 1fr; } }
```

Tailwind：`@container 语法：wrap 上加 @container，子项用 @md:grid-cols-[80px_1fr]`

- **框架**：原生：`@container + container-type` · shadcn/ui：无对应 · Ant Design：无对应 · Element Plus：无对应
- **慎用**：container-type: inline-size 会建立新的包含块，里面的 sticky/百分比定位会变；旧浏览器要 fallback。
