#!/bin/zsh
# Codex CLI 原生 image_gen 出一张图。用法：gen-run.sh <out_dir> <name> <prompt> [ref.png]
# 带 ref 时以 -i 喂参考图（产品特写 / 品红底抠图必须带实拍）。已存在则跳过。
out_dir="$1"; name="$2"; prompt="$3"; ref="$4"
mkdir -p "$out_dir/logs"; out="$(cd "$out_dir" && pwd)/$name.png"
[ -f "$out" ] && { echo "skip $name"; exit 0; }
start=$(date +%s); refarg=(); [ -n "$ref" ] && refarg=(-i "$ref")
codex exec --skip-git-repo-check --ephemeral -s workspace-write "${refarg[@]}" -- "Generate one image with the built-in image generation tool at the largest size the tool allows. Prompt: $prompt. Save the PNG exactly as $out and reply only with that absolute path." > "$out_dir/logs/$name.log" 2>&1
echo "$name exit=$? $(( $(date +%s)-start ))s $( [ -f "$out" ] && echo OK || echo MISSING )"
