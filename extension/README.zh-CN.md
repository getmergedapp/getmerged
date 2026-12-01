<sub><a href="README.md">English</a> · <b>简体中文</b></sub>

# GetMerged Chrome 扩展（中文版）

> **写代码之前，先看清。** 在 GitHub 仓库页头和 Pull Request 页面直接注入 GetMerged 的实时 C-Rank™（S→D）评级、评审中位时长、外部 PR 合并概率与维护者巴士因子。

---

## ⚡ 功能

1. **仓库页头评分卡**：
   - 在任意 GitHub 仓库标题下方注入一张轻量的遥测卡片。
   - 显示实时 C-Rank 等级徽标（S、A、B、C、D）、评分 / 100、评审中位响应时长、外部 PR 合并率与活跃维护者数量。
   - 一键跳转到 [GetMerged](https://getmerged.abhishekco.de) 查看完整多维遥测数据。
2. **PR 页面情境提示条**：
   - 浏览 `github.com/:owner/:repo/pull/:id` 时，立即给出“现实检查”：
     - **S/A 级**：*“🌟 响应积极：该仓库约合并 75% 的外部 PR，评审中位时长在 4 小时以内。”*
     - **D 级**：*“⚠️ 鬼城风险：外部 PR 合并率仅 12%，平均处理时长 40+ 天。”*
3. **可交互的工具栏弹窗**：
   - 点击 Chrome 工具栏中的扩展图标，查看当前标签页的评分卡，或随时查询任意开源仓库。
4. **离线与缓存容错**：
   - 内置内存缓存与 `chrome.storage.local` 缓存，10 分钟 TTL 与 LRU 淘汰，确保浏览 GitHub 时几乎零布局延迟。

> **汉化说明**：本版本的扩展名称、描述、弹窗、注入卡片与 PR 提示条均已翻译为简体中文；遥测数据本身来自 GetMerged 上游 API。

---

## 🛠️ 快速安装（开发者模式）

将本扩展加载进任意 Chromium 内核浏览器（Google Chrome、Brave、Arc、Edge），30 秒内即可完成：

1. 克隆或下载本仓库：
   ```bash
   git clone git@github.com:getmergedapp/getmerged.git
   cd getmerged/extension
   ```
2. 打开浏览器并访问：
   ```
   chrome://extensions
   ```
   （Edge 为 `edge://extensions`）
3. 打开右上角的**开发人员模式**。
4. 点击左上角的**加载已解压的扩展程序**。
5. 选择本仓库的 `extension/` 目录。
6. 打开任意 GitHub 仓库（例如 `https://github.com/facebook/react` 或 `https://github.com/gin-gonic/gin`），即可立即看到评分卡。

---

## 📦 本地构建 / 打包

### Windows

```powershell
cd extension
.\build.cmd
# 或者
powershell -NoProfile -ExecutionPolicy Bypass -File .\build.ps1
```

构建脚本会依次校验 `manifest.json`、图标与核心文件，执行 JavaScript 语法检查，然后把可上传的 ZIP 输出到：

```
extension/dist/getmerged-chrome-extension.zip
```

### macOS / Linux / Git Bash

```bash
cd extension
./build.sh
```

> 如果系统没有 `zip` 命令，`build.sh` 会自动回退到 Python 或 Windows PowerShell 完成打包。

ZIP 根目录包含 `manifest.json`，可直接用于 Chrome Web Store 上传，或解压后以“加载已解压的扩展程序”方式加载。

---

## 📁 目录结构

```
extension/
├── manifest.json          # 扩展清单（中文名称与描述）
├── background.js          # Service Worker：API 请求与缓存
├── content.js             # GitHub 页面注入逻辑
├── content.css            # 注入卡片 / PR 提示条样式
├── popup.html / popup.js  # 工具栏弹窗
├── popup.css              # 弹窗样式
├── icons/                 # 16/32/48/128 图标
├── build.ps1 / build.cmd  # Windows 构建脚本
└── build.sh               # macOS / Linux / Git Bash 构建脚本
```
