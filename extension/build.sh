#!/usr/bin/env bash
# GetMerged Chrome 扩展构建与打包脚本（macOS / Linux / Git Bash）
set -euo pipefail
cd "$(dirname "$0")"

echo "==> 正在校验 GetMerged 扩展..."

# 1. 校验 manifest JSON
node -e "JSON.parse(require('fs').readFileSync('manifest.json','utf8')); console.log('✓ manifest.json 是合法 JSON');"

# 2. 校验图标资源
for icon in 16 32 48 128; do
  if [ ! -f "icons/icon${icon}.png" ]; then
    echo "✗ 缺少 icons/icon${icon}.png"
    exit 1
  fi
done
echo "✓ 图标 16/32/48/128 齐全"

# 3. 校验核心文件
for f in background.js content.js content.css popup.html popup.js popup.css; do
  if [ ! -f "$f" ]; then
    echo "✗ 缺少 $f"
    exit 1
  fi
done
echo "✓ 核心脚本与样式齐全"

# 4. JavaScript 语法检查
for js in background.js content.js popup.js; do
  node --check "$js"
done
echo "✓ JavaScript 语法检查通过"

# 5. 打包 ZIP（排除构建脚本、dist、.git 等非扩展文件）
rm -rf dist
mkdir -p dist
ZIP_PATH="dist/getmerged-chrome-extension.zip"

if command -v zip >/dev/null 2>&1; then
  zip -r -q "$ZIP_PATH" . -x 'dist/*' '*.git/*' 'build.sh' 'build.ps1' 'build.cmd' '*.DS_Store'
elif command -v python3 >/dev/null 2>&1 || command -v python >/dev/null 2>&1; then
  PYTHON_BIN="$(command -v python3 || command -v python)"
  "$PYTHON_BIN" - "$ZIP_PATH" <<'PY'
import os
import sys
import zipfile

output = sys.argv[1]
skip_dirs = {".git", "dist", "__pycache__"}
skip_files = {"build.sh", "build.ps1", "build.cmd", ".DS_Store"}

with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
    for root, dirs, files in os.walk("."):
        rel = os.path.relpath(root, ".")
        if rel == ".":
            dirs[:] = [d for d in dirs if d not in skip_dirs]
        for name in files:
            if name in skip_files:
                continue
            path = os.path.normpath(os.path.join(root, name))
            archive.write(path, os.path.relpath(path, ".").replace(os.sep, "/"))
PY
elif command -v powershell.exe >/dev/null 2>&1; then
  # Windows Git Bash 兜底：交给 PowerShell 构建脚本
  exec powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./build.ps1
else
  echo "✗ 未找到可用的打包工具（zip / python / powershell）。"
  exit 1
fi

if [ ! -f "$ZIP_PATH" ]; then
  echo "✗ 打包失败：未生成 $ZIP_PATH"
  exit 1
fi

echo "✓ 扩展打包成功：$ZIP_PATH（$(du -h "$ZIP_PATH" | cut -f1)）"
echo "==> 可在 chrome://extensions 开启开发者模式并加载本 extension 目录，或上传 dist 中的 ZIP。"
