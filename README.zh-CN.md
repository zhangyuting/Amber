<div align="center">

<img src="docs/banner.svg" alt="Amber — 让对话比账号活得更久" width="720" />

[![在线体验](https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E4%BD%93%E9%AA%8C-amber--claude.pages.dev-c96442)](https://amber-claude.pages.dev/)
[![License: MIT](https://img.shields.io/badge/license-MIT-c96442.svg)](LICENSE)
[![无构建步骤](https://img.shields.io/badge/build-none-c96442)](#%E5%BF%AB%E9%80%9F%E5%BC%80%E5%A7%8B)
[![100%25 客户端](https://img.shields.io/badge/runtime-browser--only-c96442)](#%E9%9A%90%E7%A7%81)
[![语言](https://img.shields.io/badge/i18n-EN%20%C2%B7%20%E4%B8%AD%E6%96%87-c96442)](#)

[English](./README.md) · **简体中文**

### → [amber-claude.pages.dev](https://amber-claude.pages.dev/)

</div>

---

**Amber** 是一个轻量的纯静态网页，用来打开 Claude.ai 给你的数据导出（`设置 → 隐私 → 导出数据`），让你**完全离线、在自己的浏览器里**，按照原本在 Claude 上的样子读到每一段对话、项目、记忆、Artifact 与可视化组件——**不会上传任何数据**。

为账号被封禁、删除或冻结的那一天准备：把 `.zip` 拖进去，你的存档就在那里。

> **还没有自己的导出？** 直接打开 [amber-claude.pages.dev](https://amber-claude.pages.dev/)，把拖放区旁边那张 **`amber-demo.zip`** 卡片拖到拖放区，Amber 立刻加载演示数据——无需注册，无需登录。

## 主要特性

- 🟠 **全程留在本地**。zip 在浏览器里解析。无服务端、无上传、无遥测。**连开发者都看不到你的数据**。
- 📜 **导出里有什么，就读什么**，按 Claude 上的原貌：
  - 对话——Markdown、带语法高亮的代码、**LaTeX 数学公式**、Claude 的「思考」过程、Artifacts、工具调用、附件、文件引用、对话摘要。
  - **可视化组件**——在沙盒 iframe 中实时重新渲染（Chart.js、D3、自定义 SVG 图表、可交互原型都正常工作）。
  - **项目**——名称、描述、系统提示词、附加文档、项目记忆。
  - **记忆**——全局对话记忆与每个项目的记忆。
  - **设计对话**——独立的 Claude 设计画布对话与对应的工具调用。
  - **账号与统计**——用户资料、对话时间线直方图、消息最多的对话排名。
- 🌗 **浅色 + 深色模式**，两种模式下代码高亮都正常。
- 🌐 **双语界面**——English + 简体中文，右上角一键切换。
- 🔍 **跨对话全文搜索**（按 `/` 聚焦搜索框）。
- 💾 **IndexedDB 缓存**，刷新页面后数据仍在；可在帮助对话框中随时清除。
- 🛡️ **可审计**。一个 HTML、一个 CSS、一个 JavaScript 文件，加上 vendor 依赖。源码总量约 5,000 行。**零构建步骤**。

## 怎么试

**[→ 打开 amber-claude.pages.dev](https://amber-claude.pages.dev/)** — 无需安装，无需登录。

### 🧪 演示模式（不需要自己的导出）

欢迎页面在拖放区旁边有一张倾斜的 **`amber-demo.zip`** 卡片。把它拖到拖放区（手机上直接点击）即可加载一份手写的演示——覆盖了 Markdown、数学公式、代码、思考过程、Artifacts、沙盒可视化、图表、文件编辑历史、项目与记忆等所有典型场景。**演示内容会跟随页面语言**：先把页面切换到中文，再拖那个卡片，加载的就是中文版演示。

### 📥 用自己的导出

1. 在 Claude 中获取导出：**设置 → 隐私 → 导出数据**。Claude 会在数小时内把下载链接发到你的邮箱。
2. 打开 Amber，把 `data-…batch-0000.zip` 拖到拖放区（或点击选择文件）。
3. 通过左侧标签浏览：
   - **对话**——所有对话，按最近更新排序
   - **项目**——系统提示词与上传的文档
   - **设计**——全屏设计画布对话
   - **记忆**——Claude 关于你的长期记忆
   - **账号**——统计信息、时间线、源文件元数据

按 `/` 聚焦搜索框，按 `?` 查看快捷键，按 `Esc` 清除。

## 快速开始

**没有 `npm install`，没有构建步骤，没有工具链**。整个仓库就是普通的 HTML/CSS/ES2020 JavaScript，加上 vendor 依赖。

```bash
git clone https://github.com/zhangyuting/Amber.git
cd amber
python3 -m http.server 8765
# 打开 http://localhost:8765
```

就这样。

### 三种部署方式

**1. 直接打开 `index.html`**。macOS 上双击或 `open index.html`。
> 注意：Chrome 在 `file://` 协议下禁用 IndexedDB，所以「记住我的数据」缓存功能在 Chrome + 直接打开模式下用不了——每次访问都得重新拖 zip。Safari 和 Firefox 在 `file://` 下都正常。Chrome 想要缓存请用方式 2 或 3。

**2. 任意静态服务器**。`python3 -m http.server 8765`、`npx serve`、`caddy file-server`、`php -S localhost:8000`——任何能托管静态文件的工具都行。

**3. Cloudflare Pages / GitHub Pages / Netlify**。把仓库推到 GitHub，让平台指向仓库根目录即可。
- **构建命令**：留空
- **输出目录**：`/`（仓库根目录就是站点根目录）
- `_headers` 已经为 Cloudflare Pages 配好了严格的 CSP 和 vendor 库的长缓存策略。
- 仓库里有 `.nojekyll`，GitHub Pages 不会对文件做任何转换。

无论部署到哪里，导出仍然完全在客户端解析——你的数据也不会进入托管商的服务器。

## 隐私

这是这个项目最核心的承诺。整个项目足够小，你完全可以一个晚上自己审完。

- **严格的 CSP**——`index.html` 与 `_headers` 中：`default-src 'self'`、`connect-src 'self'`、`frame-ancestors 'none'`。无远程脚本、无埋点、无第三方 iframe。
- **净化**。所有用户提供的内容（zip 内容、消息文本、`file_text`）在到达 DOM 之前，都会经过 DOMPurify 处理。
- **沙盒组件**。可视化组件渲染在 `<iframe sandbox="allow-scripts">` 中——没有 `allow-same-origin`，所以一个恶意组件无法读取父页面。
- **仅同源**。页面加载完成后，本应用唯一可能发起的网络请求是发往**自身源**的——而这只在你**主动选择**加载演示数据时才会发生（去取打包的 `amber-demo-*.zip`）。
- **本地缓存**。解析后的 JSON 存在你浏览器的 IndexedDB 里。在帮助对话框中随时清除。

## 工作原理

```
┌─────────┐   拖入       ┌──────────┐   解析     ┌──────────────┐
│ .zip    │─────────────▶│ JSZip    │──────────▶│ JSON 在内存中 │
│ (浏览器)│              │ (浏览器) │            │ (state.{...})│
└─────────┘              └──────────┘            └──────┬───────┘
                                                        │
                                                        │ 渲染
                                                        ▼
                                            ┌────────────────────┐
                                            │  marked → DOMPurify│
                                            │  → KaTeX (数学)    │
                                            │  → highlight.js    │
                                            │  → 沙盒 iframe     │
                                            │     (可视化组件)   │
                                            └─────────┬──────────┘
                                                      │
                                                      ▼
                                              IndexedDB 缓存
                                              (仅解析后的 JSON)
```

vendor 依赖（全部从同源加载）：

- [JSZip](https://stuk.github.io/jszip/)——读取 zip
- [marked](https://marked.js.org/)——渲染 Markdown
- [DOMPurify](https://github.com/cure53/DOMPurify)——净化 HTML
- [KaTeX](https://katex.org/)——渲染 LaTeX 公式
- [highlight.js](https://highlightjs.org/)——代码语法高亮

## 项目结构

```
amber/
├── index.html              # 整个应用的外壳
├── app.js                  # 所有逻辑
├── styles.css              # 所有样式
├── vendor/                 # vendor 依赖
├── amber-demo-en.zip       # 演示数据 — 英文内容
├── amber-demo-zh.zip       # 演示数据 — 中文内容
├── scripts/
│   └── build_demo_zip.py   # 重新生成两份演示 zip
├── docs/
│   └── screenshots/        # README 引用的截图
├── _headers                # Cloudflare Pages 响应头（CSP、缓存）
├── .nojekyll               # 让 GitHub Pages 不做任何转换
├── README.md               # English
├── README.zh-CN.md         # 简体中文（本文件）
├── CONTRIBUTING.md
└── LICENSE
```

## 哪些内容会被还原（哪些不会）

| 导出里有 | Amber 中 |
|---|---|
| 每一条消息——文本、Markdown、代码、数学公式、表格 | ✅ 完整渲染 |
| Claude 的思考过程（Thinking 块） | ✅ 默认折叠，可一键展开 |
| 工具调用（Web Fetch、MCP 等） | ✅ 完整呈现 |
| Artifacts（代码 / Markdown 面板） | ✅ 带语法高亮 |
| `visualize:show_widget`（Chart.js、D3、SVG 等） | ✅ 在沙盒 iframe 中实时渲染 |
| Claude 写的文件（`create_file` / `str_replace`） | ✅ 带下载按钮和编辑历史 |
| 项目（系统提示词、附加文档、记忆） | ✅ 完整项目视图 |
| 全局记忆 + 项目记忆 | ✅ Markdown 渲染 |
| 设计画布对话 | ✅ 独立 Tab |
| 账号信息（姓名、邮箱、UUID） | ✅ 账号 Tab |

| 导出里没有 | 原因 |
|---|---|
| Claude 生成的二进制文件（xlsx、pdf、png、docx、pptx、zip） | 导出里只保留**生成它们的脚本**——重新运行即可还原 |
| **你上传**给 Claude 的文件原文件 | 导出里只有提取出的文本内容 |

Claude.ai 的网页 UI 把这两类内容混在右侧的「Artifacts」面板里，容易让人误解。一个简单判断标准：在 Claude.ai 上以**文本/代码/Markdown** 形式直接显示的内容会在导出里；以**下载 Office / PDF / 图片**形式呈现的内容只有生成它的脚本。

## 贡献

欢迎提 Issue 和 PR。在动手之前请先读 [CONTRIBUTING.md](CONTRIBUTING.md)——Amber 刻意保持小巧、依赖轻，「一个 HTML、一个 CSS、一个 JS、零构建」是不可妥协的硬约束。

特别欢迎以下贡献：

- **UI 字符串的其他语言翻译**（除 EN / 中文之外）
- 带清晰复现的 bug 修复
- 无障碍改进
- 我们尚未处理的工具调用类型的渲染器

> 文档（包括 CONTRIBUTING 与 issue 模板）目前以英文为主，但用中文提 issue 完全没问题。

## 协议

[MIT](LICENSE)——随便用，无任何担保。

## 致谢

- [Anthropic](https://www.anthropic.com/) 提供 [Claude](https://claude.ai/)，以及一份结构干净的数据导出。
- JSZip、marked、DOMPurify、KaTeX、highlight.js 的维护者们。
- 每一个让 Amber 有机会读到自己 `data-…batch-0000.zip` 的人。

---

<sub>为什么叫 "Amber"（琥珀）？琥珀把生命原样封存——可读、可触摸，即使原本的存在已经不复存在。这就是这个项目想做的事。</sub>
