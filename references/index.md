# 索引（一行一条）

> 由 `data/terms.json` 生成。查词优先用 CLI `ui-vocab <词>`，需要上下文时再读分类文件。

## 质感 / 效果 — `references/effect.md`

- **玻璃拟态** Glassmorphism — 半透明面板 + 背景模糊，让下层内容透出来但看不清细节。
- **半透明填充** Translucent fill — 只降低背景不透明度，不做模糊，能看清背后内容。
- **拟态 / 软拟物** Neumorphism — 同色背景 + 一明一暗两道方向相反的阴影，做出被压出来或按下去的错觉。
- **新粗野主义** Neubrutalism — 大色块 + 粗黑描边 + 无模糊的硬边投影，刻意粗糙。
- **弥散辉光** Aurora / ambient glow — 几个大模糊的彩色圆形光斑铺在背景上，形成柔和的范围光。
- **网格渐变** Mesh gradient — 用 3～5 个径向渐变叠出无方向感的过渡底图。
- **噪点纹理** Noise / grain — 叠一层低不透明度噪点，消掉渐变的塑料感并掩盖色带。
- **内发光** Inner glow — inset 阴影在元素内侧打一圈光，让面板像被从后方照亮。
- **渐变描边** Gradient border — 双层 background（padding-box + border-box）实现真正的渐变边线。
- **光标跟随光斑** Spotlight (cursor-follow) — 用 CSS 变量记录指针位置，radial-gradient 在光标处点亮一小片。
- **旋转渐变描边** Conic spinning border — conic-gradient 绕圈旋转 + mask 挖空中间，做出沿边框跑动的光。
- **边缘渐隐** Masked fade (edge fade) — mask-image 线性渐变把元素的上下/左右边缘吃掉，暗示内容还在延伸。
- **滚动阴影** Scroll shadow — 顶部/底部出现内阴影，告诉用户“这里还能滚”。
- **发丝边** Hairline border — 一个物理像素级的细描边，用半透明色而不是实色灰。
- **分层投影** Layered elevation shadow — 2～4 层不同半径不同不透明度的阴影叠加，模拟真实受光。

## 组件 / 模式 — `references/component.md`

- **浮层 / 锚定面板** Popover — 锚定在触发元素旁的非模态浮层，里面可以放链接和控件。
- **提示气泡** Tooltip — 悬停/聚焦时出现的纯文本提示，不可交互，不放链接和按钮。
- **说明气泡** Info tip / toggletip — 一个 ⓘ 按钮，点击/聚焦打开一小段解释，不是 hover 的 tooltip。
- **悬浮预览卡** Hover card — 悬停触发的浮层，但内容可交互（可以点进去），和 tooltip 不是一类。
- **模态弹窗** Modal dialog — 居中浮在页面之上、遮罩背景、拦截其余交互，直到关闭。
- **侧边抽屉** Drawer — 从视口侧边推入的面板，页面的其余部分一般仍然可见。
- **底部弹层** Bottom sheet — 从屏幕底部升起的面板，移动端代替弹窗和下拉菜单。
- **命令面板** Command palette — 键盘唤起的全屏搜索浮层，用来执行命令或跳转。
- **气泡确认** Popconfirm — 点删除后在原地弹出一个带确认按钮的小气泡，而不是整页弹窗。
- **轻提示** Toast — 非阻塞、自动消失的短消息，常带撤销。
- **通栏提示条** Banner — 横跨内容区的常驻提示条，用于应用级状态（只读模式、故障中）。
- **内联提示** Inline alert — 嵌在页面内容里的提示块，解释这块内容的状况。
- **胶囊标签 / 筛选块** Chip — 紧凑的、可交互或可删除的小块，用于筛选、选中或多选。
- **徽标 / 状态标签** Badge — 紧邻内容的小标记，显示状态或计数，不可交互。
- **分段控件** Segmented control — 一排互斥按钮，选中项用一块滑块背景标出。
- **标签页** Tabs — 一排互斥的标签，切换的是下方的内容区。
- **引导高亮** Spotlight tour / coach mark — 整页压暗、只留一块区域亮着，旁边配一句说明，逐步教新用户。
- **空状态** Empty state — 没有数据时显示的引导区：说明为什么空 + 下一步做什么。

## 布局 — `references/layout.md`

- **便当格布局** Bento grid — 大小不一的卡片按网格对齐拼在一起的仪表盘式排布。
- **瀑布流** Masonry — 等宽不等高的卡片按列填充，行与行不对齐。
- **吸顶头部** Sticky header — 滚动时贴在视口顶部、滚出容器后脱离的头部。
- **列表详情分栏** Split view — 左侧列表、右侧详情，各自独立滚动。
- **内嵌侧边栏** Inset sidebar — 侧栏不贴边，四周留白 + 圆角，像浮在页面里的一块面板。
- **吸附式横滑** Scroll-snap carousel — 用原生横向滚动 + scroll-snap，不用 JS 也能一张张停靠。
- **通栏 / 全出血** Full-bleed — 让某块内容突破居中容器的最大宽度，直接顶到视口两边。
- **容器查询** Container query — 按父容器宽度而非视口宽度切换样式，组件可以放到任何位置。

## 排版 — `references/typography.md`

- **引题小字** Eyebrow / overline — 标题上方那行小号、大写、加字距的文字，用来分类。
- **等宽数字** Tabular figures — 让每个数字占同样宽度，表格和跳动计数不会左右抖。
- **多行截断** Line clamp — 限制显示行数，超出部分加省略号。
- **换行平衡** Text balance / pretty — 让浏览器均衡分配各行长度，标题不会最后一行只剩一个词。
- **行宽 / 最佳行长** Measure (line length) — 正文单行 45～75 字符（约 65ch）最易读。
- **字距** Tracking (letter-spacing) — 大字号收紧、小字号放大写字母时放宽，是排版的基本手感。

## 动效 — `references/motion.md`

- **级联出场** Stagger — 多个元素按固定延迟依次动画，形成波浪。
- **弹簧动画** Spring — 由刚度/阻尼描述的运动，会过冲再回来，适合手势和拖拽。
- **进场减速缓动** Ease-out for entrances — 元素出现用 ease-out（快起慢收），离开用 ease-in，符合物理直觉。
- **从触发点展开** Origin-aware animation — 浮层从触发它的按钮位置展开，而不是从自己中心缩放。
- **共享元素转场** Shared element transition — 同一个元素在两次视图之间连续移动/变形，用户跟得上位置变化。
- **布局过渡** Layout animation (FLIP) — 元素因为 DOM 变化换了位置时，用 FLIP 补一段平滑移动。
- **橡皮筋回弹** Rubber-banding — 滚到边界后还能被拉动一点，松手弹回，表示“到头了”。
- **滚动进入动画** Scroll reveal — 元素滚进视口时才播放淡入/上移动画。
- **数字滚动** Number ticker — 数值变化时数字逐位滚动到新值，而不是瞬间替换。

## 状态 — `references/state.md`

- **骨架屏** Skeleton screen — 用和真实内容同形状的灰块替代白屏或转圈。
- **流光 / 扫光** Shimmer — 一道斜向高光在元素表面反复划过，常叠在骨架屏上。
- **键盘焦点环** Focus ring (`:focus-visible`) — 只在键盘导航时出现的可见焦点框，鼠标点击不出现。
- **禁用态** Disabled state — 控件不可用时的视觉与语义状态：降不透明度 + 禁用指针 + aria。
- **乐观更新** Optimistic update — 点完立刻把结果画到界面上，请求失败再回滚并提示。
