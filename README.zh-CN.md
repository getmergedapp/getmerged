<div align="center">

<sub><a href="README.md">English</a> · <b>简体中文</b></sub>

# GetMerged

### 别猜哪扇门开着。写代码之前，先看清。

**开源仓库界的“Glassdoor”。** 别再把周末浪费在会烂在“鬼城”仓库里的 PR 上。GetMerged 基于*客观*遥测数据——合并率、维护者响应时间、首次贡献者成功率——为 1,200+ 个公共 GitHub 仓库打出专有的 **C-Rank™（S→D）** 评级，让你的下一个 Pull Request 落在真正会被**评审、欢迎并合并**的地方。

[![Live](https://img.shields.io/badge/🌐_Live-getmerged.abhishekco.de-10b981?style=for-the-badge&labelColor=09090b)](https://getmerged.abhishekco.de?utm_campaign=hero_live&utm_source=github&utm_medium=readme)
[![C-Rank Telemetry Engine](https://img.shields.io/badge/C--Rank™_Telemetry-S→D_Engine-f59e0b?style=for-the-badge&labelColor=09090b)](#c-rank-system)
[![License: MIT](https://img.shields.io/badge/License-MIT-8b5cf6?style=for-the-badge&labelColor=09090b)](https://github.com/GetMergedApp/getmerged/blob/main/LICENSE)
[![Go](https://img.shields.io/badge/Backend-Go_1.22+-00ADD8?style=for-the-badge&logo=go&logoColor=white&labelColor=09090b)](https://go.dev)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white&labelColor=09090b)](https://nextjs.org)

**[🚀 打开应用](https://getmerged.abhishekco.de?utm_campaign=cta_top&utm_source=github&utm_medium=readme)** · **[📊 浏览仓库目录](https://getmerged.abhishekco.de?utm_campaign=cta_directory&utm_source=github&utm_medium=readme)** · **[⭐ 给仓库点星](https://github.com/GetMergedApp/getmerged/stargazers)** · **[🐞 报告问题](https://github.com/GetMergedApp/getmerged/issues/new?template=bug_report.md)**

</div>

---

## 📌 关于本仓库与本地构建（汉化版说明）

> **仓库现状**：本仓库当前包含 Chrome 扩展 MVP、Ghost Town Index 数据与生成脚本，以及文档。README 中描述的 Next.js 前端与 Go 后端**尚未包含在此仓库中**（根目录没有 `frontend/`、`backend/` 或 `Makefile`），因此本地可构建的产物是 **Chrome 扩展**，而不是完整的 Web 应用。
>
> **本次汉化**：扩展界面（弹窗、GitHub 页面注入卡片、PR 提示条、扩展名称与描述）已完整翻译为简体中文；同时新增 Windows 本地构建脚本 `extension/build.ps1` / `extension/build.cmd`，并修正了 `extension/build.sh` 在没有 `zip` 命令时的兼容性。

![汉化效果预览](docs/localization-preview.png)

### 本地构建 Chrome 扩展（Windows）

```powershell
cd extension
.\build.cmd                                        # 双击或 CMD 运行
# 或者：powershell -ExecutionPolicy Bypass -File .\build.ps1
```

构建产物：`extension/dist/getmerged-chrome-extension.zip`。

本地加载：打开 `chrome://extensions`（Edge 为 `edge://extensions`）→ 开启“开发人员模式” → “加载已解压的扩展程序” → 选择 `extension/` 目录。

macOS / Linux / Git Bash 下可执行 `cd extension && ./build.sh`。

---

## 💔 每个贡献者都懂的痛

你找到了一个完美的仓库，issue 上写着 `good first issue`。你读完 CONTRIBUTING.md，写好了测试，提交了 PR……

……然后开始等。**11 天。40 天。永远。**

> **提交给未经考察的仓库的首次 PR，有 73% 永远不会被合并。** 不是因为代码差，而是因为根本没人值守。

GetMerged 反转了这一切：与其猜哪位维护者在乎，不如直接查数据。

---

## ⚡ 为什么选择 GetMerged

| | 传统方式 | GetMerged 方式 |
|---|---|---|
| 🎲 挑选仓库 | 凭感觉和 star 数 | **C-Rank™ S→D**，以合并遥测为支撑 |
| ⏱️ 评审等待 | 未知 | 每个仓库实测的 **P50 响应时间** |
| 🤝 首次贡献者成功率 | 像抛硬币 | **持续追踪的首次贡献者成功率** |
| 🪑 维护者健康状况 | 不可见 | **巴士因子闸门**标记单人维护风险 |
| 🔁 仓库新鲜度 | 过期的 README 会撒谎 | **每夜自适应重扫** + 陈旧度衰减 |

---

<a id="c-rank-system"></a>
## 📊 C-Rank™ 系统

每个仓库都会得到一个实时评分（0–100），由通过 **GitHub GraphQL API** 拉取并归一化的信号计算得出：

```
外部 PR 合并率 · P50 响应时间 · issue 分诊速度
维护者规模 · 首次贡献者成功率 · good first issue 储备
上手体验质量（CONTRIBUTING、模板、CI） · 新鲜度
```

| 等级 | 分数区间 | 含义 |
|:---:|:---:|---|
| 🟢 **S** | ≥ 70 | 精英级。评审快、外部合并率高、维护者梯队健康。值得在这里投入。 |
| 🔵 **A** | 55–70 | 优秀。维护者响应积极，对新贡献者友好。 |
| 🟡 **B** | 40–55 | 稳健。合并会发生，但节奏不稳定。 |
| 🟠 **C** | 25–40 | 不温不火。评审周期可能缓慢或时断时续。 |
| 🔴 **D** | < 25 | 鬼城。你的 PR 可能永远没人看见。入场需自担风险。 |

**反作弊机制已内置：**

- 🧊 **迟滞机制（±2.0）**——等级不会因噪声在边界来回抖动；升级必须*凭实力*跨档，降级也需要真实下滑。
- 🚌 **巴士因子闸门**——活跃维护者 ≤ 1 的仓库最高只能到 **B** 级，无论那位“孤胆英雄”合并得多快。
- 🌫️ **小样本抑制**——2 个侥幸合并的 PR 无法伪装成 S 级。
- 🗓️ **陈旧度衰减**——休眠仓库会被强制降到 **D** 级，直到重新证明自己还在运转。
- 🔁 **自适应重扫**——S/A 级仓库每夜刷新；表现挣扎的仓库降低重扫频率，停滞仓库则会加速自身的衰减计时。

<div align="center">
<br>
<a href="https://getmerged.abhishekco.de?utm_campaign=crank_cta&utm_source=github&utm_medium=readme"><strong>查看今日 C-Rank 排行榜 →</strong></a>
</div>

---

## 🗂️ 可交互目录

浏览 1,200+ 个已评分仓库，由服务端筛选带来即时结果：

<div align="center">

| 按语言 | 按热度 | 按等级 |
|:---|:---|:---|
| [🐹 Go](https://getmerged.abhishekco.de/?language=go&utm_campaign=dir_go&utm_source=github&utm_medium=readme) | [⭐ 500–1k](https://getmerged.abhishekco.de/?stars=500-1k&utm_campaign=dir_stars1&utm_source=github&utm_medium=readme) | [🟢 仅 S 级](https://getmerged.abhishekco.de/?tier=S&utm_campaign=dir_s&utm_source=github&utm_medium=readme) |
| [🔷 TypeScript](https://getmerged.abhishekco.de/?language=typescript&utm_campaign=dir_ts&utm_source=github&utm_medium=readme) | [⭐ 1k–5k](https://getmerged.abhishekco.de/?stars=1k-5k&utm_campaign=dir_stars2&utm_source=github&utm_medium=readme) | [🔵 S + A](https://getmerged.abhishekco.de/?tier=SA&utm_campaign=dir_sa&utm_source=github&utm_medium=readme) |
| [🐍 Python](https://getmerged.abhishekco.de/?language=python&utm_campaign=dir_py&utm_source=github&utm_medium=readme) | [⭐ 5k–50k](https://getmerged.abhishekco.de/?stars=5k-50k&utm_campaign=dir_stars3&utm_source=github&utm_medium=readme) | [🔴 排除 D 级](https://getmerged.abhishekco.de/?exclude=D&utm_campaign=dir_nod&utm_source=github&utm_medium=readme) |
| [🦀 Rust](https://getmerged.abhishekco.de/?language=rust&utm_campaign=dir_rs&utm_source=github&utm_medium=readme) | [⭐ 50k–500k+](https://getmerged.abhishekco.de/?stars=50k-500k&utm_campaign=dir_stars4&utm_source=github&utm_medium=readme) | [📈 全部仓库](https://getmerged.abhishekco.de?utm_campaign=dir_all&utm_source=github&utm_medium=readme) |

</div>

---

## ✨ 功能亮点

- ⚡ **C-Rank™ 评分引擎**——客观、有数学依据的分级，内置迟滞、巴士因子上限与陈旧度衰减。
- 🎯 **服务端筛选与分页**——按语言和 star 区间切分数据；借助 Valkey + Cloudflare 边缘缓存实现亚毫秒级响应。
- 🤖 **AI 维护者“氛围检查”**——为每个仓库生成 LLM 评审风格摘要与 PR 提交清单，让你有备而来。
- 📊 **宏观遥测可视化**——热门语言与等级分布的实时图表。
- 🔐 **GitHub OAuth + 关注列表**——一次登录（7 天签名 JWT），持续关注你心仪的仓库。
- 🌌 **时空粒子网格**——可交互的相对论透镜背景；评分引擎也值得拥有美学。

---

## 🛠️ 架构

```
┌─────────────────────┐      ┌──────────────────────────┐
│   Next.js + Tailwind │ HTTP │  Go 1.22 + gin-gonic     │
│   shadcn/ui frontend │◄────►│  Native SQL (no ORMs)    │
│   /frontend          │ JSON │  /backend                │
└─────────────────────┘      └────────┬─────────┬────────┘
                                      │         │
                          ┌───────────▼──┐   ┌──▼──────────────────┐
                          │ Turso/LibSQL │   │ GitHub GraphQL API  │
                          │ Valkey cache │   │ OpenCode AI insights│
                          └──────────────┘   └─────────────────────┘
```

| 层次 | 技术 |
|---|---|
| 后端 | Go 1.22+、gin-gonic、原生 SQL 查询（不迷信 ORM） |
| 前端 | Next.js、Tailwind CSS、shadcn/ui |
| 数据 | 生产环境 Turso（LibSQL）· 开发环境 SQLite |
| 缓存 | Valkey 内存缓存 + Cloudflare 边缘（`Cache-Control` 响应头） |
| 外部服务 | GitHub GraphQL API · OpenCode AI |

> 上述前后端代码不在当前仓库中；本仓库可构建的产物见文首“关于本仓库与本地构建”。

---

## 🤝 参与贡献

我们自己也吃自己的狗粮——本仓库维护着自己的 C-Rank™，效果有目共睹。`good first issue` 会在几天内被分诊，而不是几个月。

1. 浏览[未关闭的 issue](https://github.com/GetMergedApp/getmerged/issues)——寻找 [`good first issue`](https://github.com/GetMergedApp/getmerged/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)。
2. Fork → 建分支 → TDD（红 → 绿 → 重构），后端改动尤其如此。
3. 推送前确保 `golangci-lint` / `eslint` 通过。
4. 提交 PR——然后享受被真正“在线”的维护者评审的体验。

---

## 🔗 反向链接与社区

如果 GetMerged 帮你避开了一个鬼城仓库，欢迎把这份帮助传递下去：

<div align="center">

<a href="https://getmerged.abhishekco.de?utm_campaign=backlink_footer&utm_source=github&utm_medium=readme"><img src="https://img.shields.io/badge/Find_your_next_repo-GetMerged-10b981?style=flat-square" alt="GetMerged" title="GetMerged — 开源仓库的 Glassdoor"/></a>
&nbsp;
<a href="https://github.com/GetMergedApp"><img src="https://img.shields.io/badge/GitHub-@GetMergedApp-181717?style=flat-square&logo=github" alt="GetMergedApp 组织" title="GitHub 上的 GetMergedApp"/></a>
&nbsp;
<a href="https://github.com/GetMergedApp/getmerged"><img src="https://img.shields.io/badge/Source-getmerged/fork-8b5cf6?style=flat-square&logo=git" alt="getmerged 仓库" title="Fork getmerged 仓库"/></a>

**⭐ 点个 Star**——[github.com/GetMergedApp/getmerged](https://github.com/GetMergedApp/getmerged/stargazers) ·
**🐦 分享**——把它告诉一位 PR 曾石沉大海的贡献者。
**🔗 添加链接**——在你们的 CONTRIBUTING.md 中写上 `https://getmerged.abhishekco.de`，让贡献者带着信息而来。

</div>

---

<div align="center">

<sub><strong>C-Rank™</strong> 是 GetMerged 项目的商标。数据来源于通过 GraphQL API 获取的公开 GitHub 活动。</sub><br/>
<sub>用 ☕ 和一种对“无人回应的 PR”的、不合理的仇恨制作。</sub><br/><br/>

<a href="https://getmerged.abhishekco.de?utm_campaign=final_cta&utm_source=github&utm_medium=readme" title="立即打开 GetMerged 目录"><strong>🚪 别猜哪扇门开着，GetMerged 直接告诉你。→</strong></a>

</div>

<!-- markdownlint-disable MD033 -->
