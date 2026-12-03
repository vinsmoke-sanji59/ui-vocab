# ui-vocab

[中文](./README.md) · [English](./README.en.md)

![license](https://img.shields.io/badge/license-MIT-blue)
![node](https://img.shields.io/badge/node-%E2%89%A518-brightgreen)
![tests](https://img.shields.io/badge/tests-13%20passing-green)
![terms](https://img.shields.io/badge/terms-61-orange)

> **Say the effect, get the code.** Turns "that blurred translucent block" into `glassmorphism` + `backdrop-filter: blur(12px)`.

When you vibe-code, the bottleneck is rarely writing the code — it's **not being able to say what you want**. This repo gives your agent (and you) a **reverse-lookup glossary of frontend terms**: 61 entries, each with the canonical name, aliases, CSS, Tailwind, confusable neighbours, and failure conditions.

Chinese colloquial input is a first-class entry point here (that's the original motivation), but every entry carries an English canonical name, so English queries work just as well.

![Effect preview](./assets/demo.png)

```bash
$ ui-vocab glassmorphism
玻璃拟态  Glassmorphism                             [质感 / 效果]
  半透明面板 + 背景模糊，让下层内容透出来但看不清细节。
  别名 磨砂玻璃 · 毛玻璃 · 半透明模糊 · 磨砂卡片 · frosted glass · glass · glassmorphic · vibrancy
  CSS  background: rgb(255 255 255 / 0.6); backdrop-filter: blur(12px) saturate(180%); …
  TW   bg-white/60 backdrop-blur-md backdrop-saturate-150 border border-white/25 shadow-lg
  易混 半透明填充 — 只有半透明没有模糊，下层内容清晰可读
  慎用 纯色/深色背景上几乎不可见（背后没有可模糊的内容）；每层都在采样背景，叠多层会掉帧
```

> CLI output is Chinese by design (the glossary's primary audience writes Chinese). Field labels: `别名` = aliases · `CSS`/`TW` = code · `易混` = close to · `慎用` = avoid. Use `--json` for the raw English keys:

```json
{ "id": "glassmorphism", "canonical": "Glassmorphism", "zh": "玻璃拟态",
  "aliases": ["frosted glass", "glass", "…"], "css": "…", "tailwind": "…",
  "confusedWith": [{ "id": "translucent-fill", "note": "…" }], "notFor": "…" }
```

## Three distinct problems it solves

| Problem | Looks like | Mechanism |
|---|---|---|
| **A. Can't name it** | "that… kinda transparent, blurry-behind block" | A **five-step elicitation protocol** in `SKILL.md`: element → layer → border → texture → motion, offering candidates at each step |
| **B. Can name it vaguely** | "frosted", "glowing border", "zebra rows", "mosha" | **alias / pinyin → canonical → code** mapping plus a fuzzy CLI |
| **C. Naming it wrong** | You call it `popup`; it's actually `modal-dialog` / `popover` / `sheet` / `drawer` | Per-entry `confusedWith` + `notFor` — fixes "right name, wrong mental model" |

Plain glossaries only cover B. A and C are where imprecise prompts actually come from.

## Install

**You never need to clone and maintain the source** — the first three options below install or run straight from GitHub. `git clone` is only for *editing the glossary* or local development.

| Option | Command | When |
|---|---|---|
| agent skill | `npx skills add vinsmoke-sanji59/ui-vocab` | default; install once |
| Pi package (pinned) | `pi install git:github.com/vinsmoke-sanji59/ui-vocab@v0.2.2` | on Pi, pinned version |
| try it once | `npx skills use vinsmoke-sanji59/ui-vocab` | just want to see how it answers |
| run the CLI | `npx -y github:vinsmoke-sanji59/ui-vocab mosha` | no install at all |
| edit the glossary | `git clone …` + `install.sh` | adding your own terms |

### 1. As an agent skill (recommended)

```bash
npx skills add vinsmoke-sanji59/ui-vocab
```

Installs into `.agents/skills/ui-vocab` — works for Codex, Cursor, Gemini CLI, Kimi Code CLI, Pi, and symlinks into Claude Code. Add `-g` for a global install.

Or symlink it yourself:

```bash
git clone git@github.com:vinsmoke-sanji59/ui-vocab.git ~/code/ui-vocab
~/code/ui-vocab/install.sh                 # → ~/.agents/skills/ui-vocab
~/code/ui-vocab/install.sh --with-cli      # also links the ui-vocab command
```

The agent loads it automatically when you ask "what's this effect called", or force it: `/skill:ui-vocab frosted`.

> Pick **one** of the two skill installs — installing both makes the same skill appear twice in the system prompt.

### 2. As a CLI

```bash
git clone git@github.com:vinsmoke-sanji59/ui-vocab.git ~/code/ui-vocab
cd ~/code/ui-vocab && npm link     # global `ui-vocab`
```

### 3. Just look at the effects

```bash
npm run open      # opens demo/index.html — real rendering of 20 visual effects
```

**Requirements**: Node ≥ 18, zero runtime dependencies. Only regenerating the pinyin table (`npm run build:pinyin`) needs `python3` + `pypinyin`.

## Usage

```bash
ui-vocab 磨砂玻璃                   # mixed Chinese/English, colloquial phrasing ok
ui-vocab "从下面滑上来的"            # a whole sentence
ui-vocab mosha                     # pinyin (full / initials / syllable prefixes)
ui-vocab msbl                      # 磨砂玻璃
ui-vocab "a whole sentence" --fuzzy # low-confidence candidates for full sentences (off by default)
ui-vocab glass --json              # machine-readable (css / tailwind / equiv) for agents
ui-vocab show conic-border         # one full entry
ui-vocab list effect               # browse a category
ui-vocab fw shadcn                 # list the shadcn/ui counterparts
ui-vocab show sheet --fw=antd      # show only one framework's mapping
ui-vocab alias modal-dialog 弹框    # add an alias to an existing entry
ui-vocab add                       # interactive new-entry wizard
ui-vocab add --from-file=draft.json # batch add (agents use this)
ui-vocab check                     # validate: alias clashes / dangling refs / pinyin coverage
ui-vocab build                     # regenerate references/ and demo/ from data/terms.json
```

No install needed either — npm fetches the repo on the fly and leaves nothing behind:

```bash
npx -y github:vinsmoke-sanji59/ui-vocab mosha
npx -y github:vinsmoke-sanji59/ui-vocab "从下面滑上来的" --limit=2
```

Typical prompt for an agent:

```
Build it as ui-vocab's glassmorphism, but use a hairline-border instead
```

## Coverage (61 entries)

| Category | Count | Examples |
|---|---|---|
| `effect` | 15 | glassmorphism, neumorphism, aurora-glow, noise-texture, conic-border, masked-fade, layered-shadow |
| `component` | 18 | popover, tooltip, hovercard, modal-dialog, drawer, sheet, toast, banner, chip, segmented-control, spotlight-tour |
| `layout` | 8 | bento-grid, masonry, sticky-header, split-view, inset-sidebar, scroll-snap-carousel, full-bleed |
| `typography` | 6 | eyebrow, tabular-nums, line-clamp, text-balance, measure, tracking |
| `motion` | 9 | stagger, spring, ease-out-enter, origin-aware, shared-element, layout-animation, rubber-banding |
| `state` | 5 | skeleton, shimmer, focus-visible, disabled, optimistic-update |

Full index: `references/index.md` (one line each). Per-category detail: `references/{category}.md`.

## Three ways to hit the same term

```bash
$ ui-vocab 磨砂         # Chinese colloquial
$ ui-vocab mosha       # pinyin
$ ui-vocab glass       # English
→ all resolve to Glassmorphism / 玻璃拟态
```

The pinyin table (`data/pinyin.json`, 736 chars, 9KB) is generated from the glossary itself and handles heteronyms: `tanchuang` resolves to "弹窗" because 弹 reads `dan|tan`.

## How fuzzy can you be? (measured)

I ran 20 real "things you actually say while writing code" through it:

| How you ask | Example | Result |
|---|---|---|
| **Keyword, 2–6 chars** | `磨砂` `吸顶` `扫光` `从右边滑出来` | Reliable, single hit (strict + pinyin) |
| **Sentence containing an alias** | `我要一个从右边滑出来的编辑面板` | Reliable — alias-containment resolves to `drawer` |
| **Free-form sentence** | `那个卡片鼠标移上去有一圈光跟着走` | Empty by default; with `--fuzzy`, top1 89% / top3 94% |

### Why free-form sentences return nothing by default

Because fuzzy matching **invents** answers when there is none:

```bash
$ ui-vocab 量子纠缠布局 --fuzzy
bento-grid (0.23)  masonry (0.23)  split-view (0.23)  layout-animation (0.23)
```

All noise. **A wrong term silently poisons everything built on it** — worse than no answer.

So resolution is layered:

1. **The CLI only does keywords** and returns high-confidence hits;
2. **Whole sentences belong to the agent**: `references/index.md` is 61 lines (7KB) — semantic matching is the model's job, not a string algorithm's;
3. `--fuzzy` gives candidates, but treat them as **unconfirmed**.

### Three usage rules

```bash
# 1. Name first, prompt second (an order of magnitude more accurate)
ui-vocab 磨砂            # resolves to glassmorphism
"use glassmorphism, but swap the border for hairline-border"

# 2. Prefer 2–4 char keywords over sentences
ui-vocab 吸顶            # not "that nav that sticks when you scroll"

# 3. Or hand the sentence to the agent / take candidates
ui-vocab "卡片能横着滑一张一张停住" --fuzzy
```

### Known limits

- **Concepts outside the glossary return nothing** — `zebra striping` is deliberately absent; it says "no match" instead of guessing.
- **Phrasings with too little lexical overlap miss** — `那个卡片鼠标移上去有一圈光跟着走` should resolve to `spotlight-hover`; it currently returns nothing (the aliases are 鼠标聚光 / 跟随动效 / 光斑悬停).

The fix is to let it grow — **accuracy comes from having recorded *your* phrasing, not from clever guessing**:

```bash
ui-vocab alias spotlight-hover "有一圈光跟着鼠标走"
ui-vocab "有一圈光跟着鼠标走"     # now it hits
```

## Framework mappings (29 entries)

Component-ish entries carry `equiv` for `native` / `shadcn/ui` / `Ant Design` / `Element Plus` (13 / 21 / 21 / 20 entries respectively). `null` means that library genuinely has no counterpart.

```bash
$ ui-vocab fw shadcn
shadcn/ui (21 条有对应)
  浮层 / 锚定面板         Popover        #popover
  模态弹窗              Dialog          #modal-dialog
  侧边抽屉              Sheet           #drawer
  …
```

Mappings stop at **component granularity** — no library API docs. Necessary qualifiers (`Drawer placement=bottom`) stay inline as annotations.

## Growing your own glossary

```bash
ui-vocab alias modal-dialog 弹框   # ① a new way of saying it (most common)
ui-vocab add                      # ② genuinely new concept, Q&A wizard
npm run build:pinyin               # ③ if new characters appeared (needs pypinyin)
npm run verify                    # check + build + test
npm run open                      # see the real rendering in demo/
```

Two rules:

1. **You own `canonical`.** Don't invent industry names.
2. **Record the words you actually got wrong** in `aliases`. "弹框" → `modal-dialog` is worth more than any standards-compliant synonym list, because it captures *your* language.

Field rules: `data/schema.md`.

## Layout

```
ui-vocab/
├── SKILL.md              # agent entry: lookup order, elicitation protocol, registration rules
├── data/
│   ├── terms.json        # single source of truth (61 entries, 29 with framework mappings)
│   ├── pinyin.json       # 736 characters, toneless (heteronyms joined with |)
│   └── schema.md         # field rules
├── references/           # generated from terms.json, loaded on demand by the agent
│   ├── index.md          # compact index
│   └── effect.md … state.md
├── bin/
│   ├── ui-vocab.mjs      # CLI (search / show / list / fw / add / alias / build / check / open)
│   ├── add.mjs           # registration wizard + draft validation (pure, testable)
│   └── check.mjs         # glossary validator
├── lib/                  # loading, fuzzy matching, pinyin, terminal rendering, build
├── scripts/build-pinyin.mjs  # generates the pinyin table from glossary characters
├── demo/index.html       # visual preview (generated)
├── evals/evals.json      # 12 behavioural eval cases for the skill
└── test/                 # 13 regression tests (search / pinyin / validation / mappings)
```

## How it compares

Reverse lookup isn't new; being **colloquial-first, code-producing and searchable** is. Details in `docs/DESIGN.md`:

| | Chinese aliases | Pinyin | Ships code | Searchable CLI | Visual preview | Framework mapping | Self-growing |
|---|---|---|---|---|---|---|---|
| `emilkowalski/skills@animation-vocabulary` (motion only) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `0xposed/skills@interface-vocabulary` | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `bklit/bklit-ui@bklit-ui-vocabulary` (charts only) | ✗ | ✗ | component props only | ✗ | ✗ | own components | ✗ |
| `bomajosiah/skills@ui-vocabulary` | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `anthropics/skills@frontend-design` (taste, not naming) | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| **ui-vocab** | **✓** | **✓** | **✓ CSS/TW** | **✓** | **✓** | **✓** | **✓** |

## Credits

- The reverse-lookup interaction format (term first, one-line definition, contrast with neighbours) was validated by Emil Kowalski's [animation-vocabulary](https://github.com/emilkowalski/skills);
- The `confusedWith` and silent-boundary ideas borrow from [bklit-ui vocabulary](https://skills.sh/bklit/bklit-ui)'s glossary and eval structure;
- The pinyin table is generated with [pypinyin](https://github.com/mozillazg/python-pinyin) (build-time only).

## Contributing

Glossary additions are very welcome — especially **terms you genuinely got wrong**:

1. Fork; no `npm install` needed (zero dependencies), just edit `data/terms.json`;
2. `npm run add` (wizard) or `node bin/ui-vocab.mjs alias <id> <alias>`;
3. `npm run verify` (check + build + test) must be green;
4. In the PR, include a `npm run open` screenshot, or explain why the entry has no visual.

## Roadmap

- [x] `ui-vocab add` wizard + `alias` for quick additions
- [x] Pinyin search (`mosha` / `msbl` / `tanchuang` heteronyms)
- [x] Framework mappings (native / shadcn / Ant Design / Element Plus)
- [ ] Thumbnail screenshots per entry, easy to paste into PRs/issues
- [ ] Reverse from an image: five-dimension breakdown → candidate terms
- [ ] More frameworks (MUI / Chakra / Vant)

## License

MIT
