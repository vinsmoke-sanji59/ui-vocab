# 质感 / 效果（`effect`）

> 表面处理：模糊、渐变、描边、投影、纹理
> 共 15 条。由 `data/terms.json` 生成，请勿手改本文件。

### 玻璃拟态 — Glassmorphism

`glassmorphism` · 别名：磨砂玻璃 · 毛玻璃 · 半透明模糊 · 磨砂卡片 · frosted glass · glass · glassmorphic · vibrancy · 亚克力

半透明面板 + 背景模糊，让下层内容透出来但看不清细节。

```css
background: rgb(255 255 255 / 0.6); backdrop-filter: blur(12px) saturate(180%); border: 1px solid rgb(255 255 255 / 0.25); box-shadow: 0 8px 32px rgb(0 0 0 / 0.12);
```

Tailwind：`bg-white/60 backdrop-blur-md backdrop-saturate-150 border border-white/25 shadow-lg`

- **易混**：半透明填充（`translucent-fill`）— 只有半透明没有模糊，下层内容清晰可读
- **易混**：拟态 / 软拟物（`neumorphism`）— 靠内外双向阴影做出凸起，不是模糊
- **慎用**：纯色/深色背景上几乎不可见（背后没有可模糊的内容）；每层都在采样背景，叠多层会掉帧；截图里看不出效果。

### 半透明填充 — Translucent fill

`translucent-fill` · 别名：半透明底色 · 透明背景块 · alpha 填充 · semi-transparent

只降低背景不透明度，不做模糊，能看清背后内容。

```css
background: rgb(255 255 255 / 0.75); border: 1px solid rgb(0 0 0 / 0.06);
```

Tailwind：`bg-white/75 border border-black/5`

- **易混**：玻璃拟态（`glassmorphism`）— 玻璃拟态额外有 backdrop-filter 模糊
- **慎用**：放在复杂纹理/图片上会变得不可读，需要加模糊或加不透明度。

### 拟态 / 软拟物 — Neumorphism

`neumorphism` · 别名：拟态 · 软拟物 · 凸起按钮 · 凹陷面板 · soft ui · 粘土感

同色背景 + 一明一暗两道方向相反的阴影，做出被压出来或按下去的错觉。

```css
background: #e8eaf0; border-radius: 16px; box-shadow: 6px 6px 12px #c5c8d2, -6px -6px 12px #ffffff;
```

Tailwind：`bg-[#e8eaf0] rounded-2xl shadow-[6px_6px_12px_#c5c8d2,-6px_-6px_12px_#ffffff]`

- **易混**：分层投影（`layered-shadow`）— 普通分层投影方向一致、背景不同色
- **慎用**：对比度极低，不满足 WCAG，别用在可点击的次要操作上；深色模式几乎无法适配；不适合正文信息密集界面。

### 新粗野主义 — Neubrutalism

`neubrutalism` · 别名：粗黑边 · 野蛮主义 · 硬边投影 · 零圆角大色块 · brutalist

大色块 + 粗黑描边 + 无模糊的硬边投影，刻意粗糙。

```css
background: #ffd93d; border: 3px solid #000; border-radius: 0; box-shadow: 4px 4px 0 #000;
```

Tailwind：`bg-[#ffd93d] border-[3px] border-black rounded-none shadow-[4px_4px_0_#000]`

- **易混**：拟态 / 软拟物（`neumorphism`）— 拟态是软阴影无描边，这里是纯黑硬描边
- **慎用**：信息密集后台系统里噪声太大；3px 描边在小尺寸控件上会压垮字形。

### 弥散辉光 — Aurora / ambient glow

`aurora-glow` · 别名：极光 · 柔光团 · 背景光斑 · 光晕背景 · 弥散光 · ambient light · glow blob

几个大模糊的彩色圆形光斑铺在背景上，形成柔和的范围光。

```css
background: radial-gradient(60% 60% at 25% 25%, rgb(124 58 237 / 0.55), transparent 70%), radial-gradient(55% 55% at 78% 62%, rgb(6 182 212 / 0.45), transparent 70%), #0b0b12;
```

Tailwind：`relative before:absolute before:inset-0 before:rounded-full before:bg-violet-500/40 before:blur-3xl`

- **易混**：网格渐变（`mesh-gradient`）— mesh 是均匀铺满的多点渐变，辉光是有明确光斑位置的
- **慎用**：会和前景文字抢注意力，正文上要压到 10% 以内不透明度；blur-3xl 大面积会显著增加合成开销。

### 网格渐变 — Mesh gradient

`mesh-gradient` · 别名：多点渐变 · 网格渐变背景 · 弥散渐变 · mesh background · 渐变网格

用 3～5 个径向渐变叠出无方向感的过渡底图。

```css
background-image: radial-gradient(at 12% 18%, #6366f1 0, transparent 55%), radial-gradient(at 82% 12%, #06b6d4 0, transparent 50%), radial-gradient(at 55% 88%, #f472b6 0, transparent 55%), radial-gradient(at 92% 78%, #fbbf24 0, transparent 45%);
```

Tailwind：`bg-[radial-gradient(at_12%_18%,#6366f1_0,transparent_55%),radial-gradient(at_82%_12%,#06b6d4_0,transparent_50%),radial-gradient(at_55%_88%,#f472b6_0,transparent_55%)]`

- **易混**：弥散辉光（`aurora-glow`）— meshe 铺满全屏，辉光是离散光斑 + 模糊
- **慎用**：Tailwind 任意值写法极长且难改，超过 3 个色点建议写成 CSS 变量或伪元素。

### 噪点纹理 — Noise / grain

`noise-texture` · 别名：颗粒感 · 噪点 · 胶片颗粒 · 磨砂质感 · grain · dither

叠一层低不透明度噪点，消掉渐变的塑料感并掩盖色带。

```css
background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E");
```

Tailwind：`[background-image:url('data:image/svg+xml,...')]`

- **慎用**：feTurbulence 在低端机上渲染有成本，优先用固定尺寸的噪声 PNG 平铺；不要叠在文字上。

### 内发光 — Inner glow

`inner-glow` · 别名：内阴影 · 内亮边 · 内发光描边 · inset glow · 内部高光

inset 阴影在元素内侧打一圈光，让面板像被从后方照亮。

```css
box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.12), inset 0 0 24px rgb(99 102 241 / 0.35);
```

Tailwind：`shadow-[inset_0_1px_0_rgb(255_255_255/0.12),inset_0_0_24px_rgb(99_102_241/0.35)]`

- **易混**：分层投影（`layered-shadow`）— 分层投影在元素外侧
- **易混**：发丝边（`hairline-border`）— 发丝边是均匀硬线，内发光有衰减
- **慎用**：小尺寸控件上会糊掉边界，此时用 hairline border。

### 渐变描边 — Gradient border

`gradient-border` · 别名：彩色边框 · 渐变边框 · 流光边框(静态) · gradient stroke

双层 background（padding-box + border-box）实现真正的渐变边线。

```css
border: 1px solid transparent; border-radius: 12px; background: linear-gradient(#0b0b12, #0b0b12) padding-box, linear-gradient(120deg, #6366f1, #06b6d4) border-box;
```

Tailwind：`border border-transparent rounded-xl [background:linear-gradient(#0b0b12,#0b0b12)_padding-box,linear-gradient(120deg,#6366f1,#06b6d4)_border-box]`

- **易混**：旋转渐变描边（`conic-border`）— conic 是绕圈旋转的动效边框
- **易混**：光标跟随光斑（`spotlight-hover`）— 光斑描边只在光标附近亮
- **慎用**：padding-box 那层必须是不透明色，玻璃/半透明面板上会失效；border-radius 两层要一致。

### 光标跟随光斑 — Spotlight (cursor-follow)

`spotlight-hover` · 别名：鼠标聚光 · 跟随动效 · 光斑悬停 · spotlight card · 探照灯效果

用 CSS 变量记录指针位置，radial-gradient 在光标处点亮一小片。

```css
background: radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgb(255 255 255 / 0.12), transparent 70%);
```

Tailwind：`[background:radial-gradient(240px_circle_at_var(--mx)_var(--my),rgb(255_255_255/0.12),transparent_70%)]`

- **易混**：引导高亮（`spotlight-tour`）— 引导用的整页压暗高亮是另一回事
- **慎用**：必须由 JS 在 pointermove 里写 --mx/--my，纯 CSS 做不到；移动端无意义，用 :hover 媒体查询关掉。

### 旋转渐变描边 — Conic spinning border

`conic-border` · 别名：AI 加载边框 · 旋转流光边框 · 跑马灯边框 · spinning border · 呼吸边框

conic-gradient 绕圈旋转 + mask 挖空中间，做出沿边框跑动的光。

```css
@property --a { syntax: '<angle>'; initial-value: 0deg; inherits: false; } .x { border: 2px solid transparent; border-radius: 12px; background: conic-gradient(from var(--a), transparent 0 60%, #6366f1 80%, transparent 100%) border-box; animation: spin 2.4s linear infinite; } .x::after { content: ''; position: absolute; inset: 2px; border-radius: 10px; background: #0b0b12; } @keyframes spin { to { --a: 360deg; } }
```

Tailwind：`较复杂，建议落地为组件 CSS`

- **易混**：渐变描边（`gradient-border`）— 静态渐变边不旋转、无动画
- **慎用**：@property 需要 Chrome 85+/Safari 16.4+；无限动画持续占合成线程，列表里不要批量用；必须尊重 prefers-reduced-motion。

### 边缘渐隐 — Masked fade (edge fade)

`masked-fade` · 别名：两端渐隐 · 淡出遮罩 · 渐隐文字 · fade mask · 边缘羽化 · 渐隐滚动区

mask-image 线性渐变把元素的上下/左右边缘吃掉，暗示内容还在延伸。

```css
mask-image: linear-gradient(to bottom, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);
```

Tailwind：`[mask-image:linear-gradient(to_bottom,transparent,#000_16px,#000_calc(100%-16px),transparent)]`

- **易混**：滚动阴影（`scroll-shadow`）— 滚动阴影只提示“可滚动”，不隐藏内容
- **易混**：多行截断（`line-clamp`）— line-clamp 是文字截断加省略号
- **慎用**：mask 会创建新层，长列表里慎用；打印/导出时内容真的丢，别用在必须可复制的文本上。

### 滚动阴影 — Scroll shadow

`scroll-shadow` · 别名：滚动边缘阴影 · 可滚动提示 · 上下渐隐阴影 · scroll hint

顶部/底部出现内阴影，告诉用户“这里还能滚”。

```css
background: linear-gradient(#fff 30%, rgb(255 255 255 / 0)) center top, linear-gradient(rgb(255 255 255 / 0), #fff 70%) center bottom, radial-gradient(farthest-side at 50% 0, rgb(0 0 0 / 0.18), transparent) center top, radial-gradient(farthest-side at 50% 100%, rgb(0 0 0 / 0.18), transparent) center bottom; background-repeat: no-repeat; background-size: 100% 40px, 100% 40px, 100% 14px, 100% 14px; background-attachment: local, local, scroll, scroll;
```

Tailwind：`建议封装成 .scroll-shadow 工具类`

- **易混**：边缘渐隐（`masked-fade`）— 渐隐是真的把内容擦掉，滚动阴影只是加视觉提示
- **慎用**：背景必须和父级同色，否则会出现色块；深色模式要重写 4 个渐变。

### 发丝边 — Hairline border

`hairline-border` · 别名：1px 细边 · 细描边 · 半透明描边 · 细分隔线 · hairline divider

一个物理像素级的细描边，用半透明色而不是实色灰。

```css
box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
```

Tailwind：`ring-1 ring-inset ring-black/8`

- **易混**：内发光（`inner-glow`）— 发丝边无衰减、无颜色扩散
- **慎用**：不要用 border 做（占布局导致尺寸抖动），用 inset shadow 或 ring；实色灰在深色模式下一换就崩。

### 分层投影 — Layered elevation shadow

`layered-shadow` · 别名：多层阴影 · 真实投影 · 高度阴影 · elevation · 柔和投影

2～4 层不同半径不同不透明度的阴影叠加，模拟真实受光。

```css
box-shadow: 0 1px 2px rgb(0 0 0 / 0.06), 0 4px 8px rgb(0 0 0 / 0.06), 0 12px 24px rgb(0 0 0 / 0.08);
```

Tailwind：`shadow-[0_1px_2px_rgb(0_0_0/0.06),0_4px_8px_rgb(0_0_0/0.06),0_12px_24px_rgb(0_0_0/0.08)]`

- **易混**：内发光（`inner-glow`）— 内发光在元素内侧
- **慎用**：单层大模糊阴影最假，agent 默认常这么写；深色模式下阴影要换成浅色外发光，否则完全看不见。
