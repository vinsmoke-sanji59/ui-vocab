# Changelog

## 0.2.2

- **feat(skill)**: SKILL.md 按查询形态分流（关键词 → CLI；整句 → 直接读 `references/index.md`，不再先试 CLI 空手一趟），并写明实测命中率
- **feat(skill)**: 要求回答带词条 id（`#glassmorphism`），让"是查的还是编的"可复核
- **test**: 16 条全绿

## 0.2.1

- **feat(search)**: 别名包含层 —— 整句里完整出现某个别名时高置信直接命中（`从右边滑出来的编辑面板` → drawer）
- **feat(search)**: `--fuzzy` 整句模糊候选（2/3/4 字覆盖 + 最长公共子串），实测 top1 89% / top3 94%，**默认关闭**
- **fix**: `bin/ui-vocab.mjs` 与 `install.sh` 补可执行位，修复 `npx skills add` 后 `ui-vocab` 命令 Permission denied
- **docs**: 两版 README 增加「能问多模糊」的实测数据、分层策略与已知边界
- **test**: 增至 16 条，含整句覆盖率抽样（top3 ≥ 80%）

## 0.2.0

- **feat(cli)**: `add` 交互式登记（TTY 问答 / 管道逐行 / `--from-file` 批量），写完自动校验并按需重建 `references/`、`demo/`
- **feat(cli)**: `alias <id> <别名>` —— 最常见的维护动作，一条命令补一个说法
- **feat(search)**: 拼音检索，支持全拼（`mosha`）、首字母（`msbl`）、音节前缀（`xiding`）、多音字（`tanchuang` → 弹窗）
- **feat(data)**: `equiv` 框架映射，29 条组件/布局/状态词条覆盖 原生 / shadcn-ui / Ant Design / Element Plus
- **feat(cli)**: `fw [框架]` 列表与 `--fw=` 单框架视图
- **fix(search)**: 纯英文查询改为词首匹配，避免 `gg` 命中 `stagger`、`tan` 命中 `layout animation`
- **fix(build)**: demo 增加「Aa 背面」背景层，半透明与模糊效果终于看得见；修正 base 样式覆盖词条样式的问题
- **test**: 13 条回归测试（检索 / 拼音噪音 / 登记校验 / 框架映射结构）

## 0.1.0

- 首个版本：61 条词条的术语反查库、CLI、`references/` 与 `demo/` 生成、SKILL.md、校验与评测用例
