---
name: ui-vocab
description: 把模糊的口语/中文样式描述反查成准确的前端术语，并给出可直接用的 CSS/Tailwind。Use when the user asks "这种效果叫什么"、"那个弹出来的框是啥"、describes a UI effect/component/layout/motion without knowing its name, or needs a precise style instruction to hand to an agent.
---

# ui-vocab

用户说得出**感觉**、说不出**名字**时用这个 skill：先查词库拿到规范名 + 实现，再回到任务。

## 查词顺序

先看用户给的是**关键词**还是**整句**，再选路径——这一步判断错，后面全是浪费。

### A. 关键词 / 短句（2～6 字，或几个词）→ 查 CLI

```bash
node <skill-dir>/bin/ui-vocab.mjs 磨砂玻璃        # 中英混搜
node <skill-dir>/bin/ui-vocab.mjs 从下面滑上来      # 口语短语
node <skill-dir>/bin/ui-vocab.mjs mosha           # 拼音/首字母：mosha、msbl、boli
node <skill-dir>/bin/ui-vocab.mjs glass --json    # 机器可读，含 css/tailwind/equiv
node <skill-dir>/bin/ui-vocab.mjs list effect      # 浏览分类
node <skill-dir>/bin/ui-vocab.mjs fw shadcn        # 某框架的对应组件全集
```

装了全局命令后可直接 `ui-vocab 磨砂玻璃`。

实测（20 条真实说法）：**关键词基本一条命中**；**整句只有 15% 命中**。CLI 是关键词检索，不做语义。

### B. 整句 / 段落式需求 → **跳过 CLI，直接读索引**

"卡片移上去有一圈光跟着走"这种，CLI 会空手，这是故意的：**宁可空手，也不错配**（错的术语会污染后面所有代码）。

```bash
# 直接读这个文件即可，61 行 / 7KB
references/index.md
```

用语义匹配挑候选——这是你的强项，比字符串算法准得多。**不要先试 CLI 再空手回来**，那只是浪费一轮工具调用。

### C. 用户明确要"给我几个候选" → `--fuzzy`

```bash
node <skill-dir>/bin/ui-vocab.mjs "整句描述" --fuzzy
```

实测 top1 89% / top3 94%，但分不清"真匹配"和"噪声"（无答案时会给一堆 0.23 的假候选）。**结果必须标注为待确认**，不能直接写进代码。

### D. 需要辨析 / 上下文 → 分类文件

`references/{effect,component,layout,typography,motion,state}.md`

**不要凭记忆编术语。** 词库没有的，明确说"词库里没有"，给最接近的近似名，并说明是近似。

## 回答格式

用户只问"叫什么"时，**先给名字**，3 行以内（**带词条 id**，方便复核 `#glassmorphism`）：

```
**玻璃拟态**（Glassmorphism）
半透明面板 + 背景模糊，让下层内容透出来但看不清细节。
易混：半透明填充（只有半透明没有模糊）
```

用户要落地时，再补 `css` / `tailwind` 两行，并**主动提一句易混项**——用户的真实错误通常是"说反了"，不是"不知道词"。

用户在用某个组件库时，再补框架对应（来自词条的 `equiv`）：

```
shadcn/ui: Sheet  ·  Ant Design: Drawer placement=bottom  ·  Element Plus: el-drawer direction=btt
```

映射只到**组件粒度**，不写框架内部 API 细节；词条写 `null` 就是该框架没有对应，如实说"没有，需要自己拼"。

## 用户描述不出来时：追问协议

别猜一次。按顺序收敛，**每步给 2–3 个候选让用户点选**（比让他描述快得多）：

1. **是什么** → 弹层 / 容器块 / 列表项 / 输入类 / 导航 / 反馈提示
2. **层级** → 内联 / 锚定浮层（popover·tooltip·hovercard）/ 模态（dialog·sheet·drawer）/ 全局（toast·banner）
3. **边界** → 无描边 / 1px 发丝边 / 渐变描边 / 发光描边 / 投影（几层）
4. **质感** → 纯色 / 半透明 / 模糊 / 渐变 / 噪点 / 纹理
5. **动效** → 无 / 缓动（进场 ease-out、出场 ease-in）/ 弹簧 / 级联 stagger / 滚动触发

第 2 步是收敛弹层的万能钥匙：90% 的"那个弹出来的框"都能归到 popover / tooltip / hovercard / dialog / sheet / drawer 之一。

## 遇到词库没有的新词

任务结束时**必须登记**，否则这个 skill 一个月就废了。优先选最轻的一条路径：

**① 只是多了个说法**（最常见，90%）→ 给已有词条加别名：

```bash
node <skill-dir>/bin/ui-vocab.mjs alias modal-dialog 弹框
```

**② 确实是新概念** → 交互式登记（一条命令问完，自动校验 + 重建 references/demo）：

```bash
node <skill-dir>/bin/ui-vocab.mjs add
# 批量/脚本：node bin/ui-vocab.mjs add --from-file=draft.json
```

**③ 手工** → 改 `data/terms.json`（字段见 `data/schema.md`），再 `check` + `build`。

登记后要向用户报告：新增/加别名的是哪条、`canonical` 是否由他确认。如果命令提示"新字符没有拼音"，提醒一句 `npm run build:pinyin`（需要 python3 + pypinyin）。

`canonical` 由**用户**拍板，不要自己发明行业名；用户的口语进 `aliases`，这是词库唯一的真值来源。

## 边界

- 只负责**命名 + 落地片段**，不做整体设计评审、不改动与本次命名无关的代码。
- 回答里带上词条 id（`#glassmorphism`）。没有 id 就说明你在凭记忆说话——这句话对你自己也成立。
- 词条里的 `notFor` 要当真：它记录的是"这个效果在什么情况下会翻车"，比定义更有价值。
- 效果能不能看，交给 `demo/index.html`（`node bin/ui-vocab.mjs open`），不要在回答里用文字描述视觉。
