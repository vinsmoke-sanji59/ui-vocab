#!/usr/bin/env bash
# 把 ui-vocab 装成 agent skill（软链到 ~/.agents/skills），可选同时全局注册 CLI
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEST_BASE="${AGENT_SKILLS_DIR:-$HOME/.agents/skills}"
DEST="$DEST_BASE/ui-vocab"
BIN_DIR="${BIN_DIR:-/usr/local/bin}"

echo "skill 源目录: $ROOT"

mkdir -p "$DEST_BASE"
if [ -e "$DEST" ] && [ ! -L "$DEST" ]; then
  echo "!! $DEST 已存在且不是软链，请先手动移走" >&2
  exit 1
fi
ln -sfn "$ROOT" "$DEST"
echo "✓ 已链接 skill: $DEST -> $ROOT"

if [ "${1:-}" = "--with-cli" ]; then
  chmod +x "$ROOT/bin/ui-vocab.mjs"
  mkdir -p "$BIN_DIR"
  ln -sfn "$ROOT/bin/ui-vocab.mjs" "$BIN_DIR/ui-vocab"
  echo "✓ 已链接命令: $BIN_DIR/ui-vocab"
  echo && echo "试试： ui-vocab 磨砂玻璃"
else
  echo
  echo "CLI 可选安装（零依赖）："
  echo "  npm link                 # 或： ./install.sh --with-cli"
fi

echo
echo "skill 已就绪。在 agent 里说「这个效果叫什么」，或强制作业： /skill:ui-vocab 磨砂"
