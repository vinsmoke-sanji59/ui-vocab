# 动效（`motion`）

> 缓动、编排、转场、物理手感
> 共 9 条。由 `data/terms.json` 生成，请勿手改本文件。

### 级联出场 — Stagger

`stagger` · 别名：错峰动画 · 依次出现 · 瀑布式入场 · 列表逐个淡入 · 延迟序列

多个元素按固定延迟依次动画，形成波浪。

```css
.item { animation: fade-up 360ms cubic-bezier(0.22, 1, 0.36, 1) both; } .item:nth-child(1) { animation-delay: 0ms; } .item:nth-child(2) { animation-delay: 40ms; } /* 或用 --i 变量 */
```

Tailwind：`[&>*]:animate-fade-up [&>*:nth-child(2)]:[animation-delay:40ms]`

- **易混**：滚动进入动画（`scroll-reveal`）— scroll reveal 由滚动触发，stagger 由出现触发
- **慎用**：延迟要 30～50ms 且总时长封顶（<500ms），否则用户会等；20 条以上列表不要逐个延迟。

### 弹簧动画 — Spring

`spring` · 别名：回弹动画 · 有弹性的过渡 · 物理动画 · bouncy · stiffness damping

由刚度/阻尼描述的运动，会过冲再回来，适合手势和拖拽。

```css
transition: transform 420ms linear(0, 0.35 18%, 0.75 34%, 0.96 48%, 1.06 60%, 1.02 72%, 1 100%);
```

Tailwind：`推荐用 motion/framer-motion 的 spring 参数，或 linear() 自定义`

- **易混**：进场减速缓动（`ease-out-enter`）— ease-out 不会过冲
- **慎用**：反复出现的微交互（hover、开关）用弹簧会显得廉价；过冲会越过边界造成内容被裁。

### 进场减速缓动 — Ease-out for entrances

`ease-out-enter` · 别名：缓入缓出选哪个 · 进场用 ease-out · 出场 ease-in · cubic-bezier

元素出现用 ease-out（快起慢收），离开用 ease-in，符合物理直觉。

```css
transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1); /* 离开 */ transition: transform 150ms cubic-bezier(0.4, 0, 1, 1);
```

Tailwind：`ease-out duration-200`

- **易混**：弹簧动画（`spring`）— 弹簧有过冲，缓动没有
- **慎用**：linear 只用于无限循环（旋转、扫光）；UI 过渡用 ease-in-out 会显得迟钝。

### 从触发点展开 — Origin-aware animation

`origin-aware` · 别名：从按钮长出来 · 锚点缩放 · 弹出从哪开始 · transform-origin 跟随

浮层从触发它的按钮位置展开，而不是从自己中心缩放。

```css
.popover { transform-origin: var(--origin, top center); animation: pop 180ms cubic-bezier(0.22, 1, 0.36, 1); } @keyframes pop { from { opacity: 0; transform: scale(0.96); } }
```

Tailwind：`origin-top-left animate-[pop_180ms_cubic-bezier(0.22,1,0.36,1)]`

- **易混**：共享元素转场（`shared-element`）— 共享元素是同一个元素跨页面移动
- **慎用**：origin 要按实际触发点动态设置，写死 origin-center 就丢了空间感。

### 共享元素转场 — Shared element transition

`shared-element` · 别名：无缝转场 · 图片放大到详情 · 元素跨页移动 · hero transition · view transitions

同一个元素在两次视图之间连续移动/变形，用户跟得上位置变化。

```css
.thumb { view-transition-name: hero; } ::view-transition-old(hero), ::view-transition-new(hero) { animation-duration: 320ms; }
```

Tailwind：`[view-transition-name:hero]`

- **易混**：从触发点展开（`origin-aware`）— origin 是浮层展开，共享元素是页面切换
- **易混**：布局过渡（`layout-animation`）— FLIP 是同一页内位置变化
- **慎用**：同屏只能有一个相同 view-transition-name；需要 document.startViewTransition 且浏览器支持度要检查。

### 布局过渡 — Layout animation (FLIP)

`layout-animation` · 别名：FLIP · 位置自动过渡 · 列表重排动画 · 元素移动动画 · reorder animation

元素因为 DOM 变化换了位置时，用 FLIP 补一段平滑移动。

```css
.item { transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1); } /* JS: 记录 first/last rect，反向 apply transform 再释放 */
```

Tailwind：`配 framer-motion layout 或自己写 FLIP`

- **易混**：共享元素转场（`shared-element`）— 共享元素跨视图，FLIP 是同视图重排
- **慎用**：每次重排都动画会让界面迟钝，批量更新时合并成一次。

### 橡皮筋回弹 — Rubber-banding

`rubber-banding` · 别名：越界回弹 · 下拉回弹 · iOS 那种拉过头弹回来 · overscroll bounce

滚到边界后还能被拉动一点，松手弹回，表示“到头了”。

```css
overscroll-behavior: contain; /* 自定义回弹需 JS 手势 + transform 阻尼 */
```

Tailwind：`overscroll-contain`

- **易混**：弹簧动画（`spring`）— 弹簧是缓动模型，橡皮筋是越界行为
- **慎用**：桌面端滚动条被覆盖会让人以为页面坏了；`overscroll-behavior` 只能关不能造，造需要 JS。

### 滚动进入动画 — Scroll reveal

`scroll-reveal` · 别名：滚到才出现 · 随滚动淡入 · 进场动画 · intersection observer 动画 · reveal on scroll

元素滚进视口时才播放淡入/上移动画。

```css
.reveal { opacity: 0; transform: translateY(12px); transition: opacity 400ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1); } .reveal.in { opacity: 1; transform: none; }
```

Tailwind：`opacity-0 translate-y-3 transition data-[in=true]:opacity-100 data-[in=true]:translate-y-0`

- **易混**：级联出场（`stagger`）— stagger 是多元素延迟，reveal 是滚动触发
- **慎用**：首屏内容不要 reveal（会等一帧才出现，像闪了一下）；必须尊重 prefers-reduced-motion。

### 数字滚动 — Number ticker

`number-ticker` · 别名：数字跳动 · 金额滚动动画 · 计数器动画 · count up · 数字翻滚

数值变化时数字逐位滚动到新值，而不是瞬间替换。

```css
font-variant-numeric: tabular-nums; transition: none; /* 需 JS 或逐位 transform 实现 */
```

Tailwind：`tabular-nums + JS 驱动`

- **易混**：等宽数字（`tabular-nums`）— 等宽数字是让它不抖，滚动是让它动
- **慎用**：实时数据频繁变化时滚动会永远播不完；且必须同时保证屏幕阅读器读到最终值。
