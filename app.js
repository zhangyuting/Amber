/* ============================================================================
   Claude Data Viewer
   Reads a Claude.ai data-export zip in the browser and renders it locally.
   ============================================================================ */

(() => {
  "use strict";

  // ----- State --------------------------------------------------------------
  const state = {
    user: null,
    conversations: [],
    projects: [],
    memories: null,           // { conversations_memory, project_memories: {uuid: text} }
    design_chats: [],
    activeTab: "conversations",
    selectedId: null,
    sortMode: "updated_desc",
    searchQuery: "",
    sourceMeta: null,         // { fileName, fileSize, importedAt }
    showDetails: localStorage.getItem("cdv-show-details") === "1",
    lang: "en",               // set by initLang()
  };

  // ----- i18n ---------------------------------------------------------------
  const I18N = {
    en: {
      "brand.tagline": "Outlast your account.",
      "brand.sub": "Open the data export Claude emails you, and read every conversation, project, and memory locally in your browser — exactly as they looked in Claude. Built for the day your account is suspended, banned, or deleted.",
      "drop.title": "Drop your export here",
      "drop.sub": 'or <span class="link-style">browse</span> for the file Claude emailed you<br>typically <code>data-…batch-0000.zip</code>',
      "demo.stamp": "DEMO",
      "demo.meta": "9 chats · 2 projects",
      "demo.cta": "Drag onto the dropzone",
      "demo.aria": "Demo export — drag onto the dropzone to try Amber",
      "demo.loading": "Loading the demo export…",
      "error.demo_failed": "Couldn't load the demo export.\n\n{msg}\n\nTip: serve this page over http(s):// rather than opening it as a file:// URL.",
      "loaded.hint": "You have data already loaded from a previous visit.",
      "loaded.open": "Open it",
      "loaded.clear": "Forget it",
      "export.hint": 'Don\'t have an export yet? Get one at <a href="https://claude.ai/settings/data-privacy-controls" target="_blank" rel="noopener noreferrer">Settings → Privacy → Export Data</a>. Claude will email you a download link.',
      "feature.local.title": "Stays on your machine",
      "feature.local.body": "Drop the zip. We parse it right in your browser — no upload, no server, no analytics. Even the developer can't see your data.",
      "feature.audit.title": "Just three files",
      "feature.audit.body": "MIT-licensed open source. The whole app is one HTML file, one CSS file, and one JavaScript file — small enough to read before you trust it.",
      "feature.reads.title": "Reads everything",
      "feature.reads.body": "Markdown and math, code with syntax highlighting, Claude's reasoning, artifacts, charts that re-render live, every file Claude wrote you, memories.",
      "footer.os": "Open source · MIT",
      "loading.zip": "Reading zip…",
      "loading.unzip": "Unzipping…",
      "loading.user": "Reading user…",
      "loading.projects": "Reading projects…",
      "loading.memories": "Reading memories…",
      "loading.conversations": "Reading conversations…",
      "loading.design": "Reading design chats…",

      "search.placeholder": "Search conversations…",
      "tab.chats": "Chats",
      "tab.projects": "Projects",
      "tab.design": "Design",
      "tab.memory": "Memory",
      "tab.account": "Account",
      "sort.updated_desc": "Newest update",
      "sort.created_desc": "Newest created",
      "sort.updated_asc": "Oldest update",
      "sort.messages_desc": "Most messages",
      "sort.name_asc": "Name A→Z",

      "list.conversations.one": "1 conversation",
      "list.conversations.many": "{n} conversations",
      "list.projects.one": "1 project",
      "list.projects.many": "{n} projects",
      "list.design.one": "1 design chat",
      "list.design.many": "{n} design chats",
      "list.of": "{visible} of {total} {noun}",

      "stats.summary": "{convs} convs · {projects} projects",
      "msgs.one": "1 msg",
      "msgs.many": "{n} msgs",

      "conv.created": "Created {date}",
      "conv.updated": "· Updated {date}",
      "conv.show_details": "Show details",
      "conv.export_md": "Markdown",
      "conv.export_json": "JSON",
      "conv.copy_id": "Copy ID",
      "conv.no_messages": "No messages in this conversation.",
      "conv.summary": "Conversation summary",
      "conv.message.one": "1 message",
      "conv.message.many": "{n} messages",

      "msg.you": "You",
      "msg.claude": "Claude",
      "msg.thinking": "Thinking",
      "msg.thinking.cutoff": "(cut off)",
      "msg.thinking.truncated": "(truncated)",
      "msg.hidden.thinking": "{n} thinking",
      "msg.hidden.tools": "{n} tool steps",
      "msg.hidden.tool": "1 tool step",
      "msg.hidden.suffix": "hidden",
      "msg.error": "This message could not be rendered.",

      "files.title": "Files in this conversation",
      "files.downloadable": "{n} downloadable",
      "files.binary": "{n} binary (not in export)",
      "files.note": "Claude's exports include text files (markdown, code) and the scripts that generated binary outputs, but <strong>not the binary files themselves</strong> (xlsx, pdf, png, pptx, docx, zip, etc.). Look for the generating script in the file list — re-running it will reproduce the binary.",
      "file.created": "created",
      "file.edits.one": "created · 1 edit",
      "file.edits.many": "created · {n} edits",
      "file.edits_only.one": "1 edit",
      "file.edits_only.many": "{n} edits",
      "file.presented_extra": "+ presented",
      "file.presented": "presented",
      "file.referenced": "referenced",
      "file.binary_label": "binary · not in export",
      "file.refs_only": "file references only — uploaded file contents are not included in the export",

      "tag.created": "Created",
      "tag.edited": "Edited",
      "tag.viewed": "Viewed",
      "tag.presented": "Presented",
      "tag.visualization": "Visualization",
      "tag.composed": "Composed message",
      "tag.chart": "Chart",
      "tag.question": "Question",

      "empty.pick": "Pick something on the left to view it here.",
      "empty.no_matches.title": "No matches",
      "empty.no_matches.body": "Nothing in {noun} mentions «{q}».",
      "empty.no_items.title": "Nothing here yet",
      "empty.no_items.body": "No {noun} found in this export.",
      "empty.clear_search": "Clear search",
      "empty.error": "Something went wrong rendering this view.",

      "memory.global.title": "Conversations memory",
      "memory.global.tag": "Global memory",
      "memory.project.tag": "Project memory",
      "memory.chars": "{n} characters",
      "memory.empty": "(empty)",

      "project.tag": "Project",
      "project.starter": "Starter",
      "project.private": "Private",
      "project.docs.one": "1 doc",
      "project.docs.many": "{n} docs",
      "project.system_prompt": "System prompt",
      "project.memory": "Project memory",
      "project.documents": "Documents",
      "project.download": "Download",

      "design.tag": "Design chat",
      "design.project_label": "Project: {name}",

      "stats.title": "Stats & overview",
      "stats.earliest": "Earliest conversation",
      "stats.latest": "Latest conversation",
      "stats.per_month": "Conversations per month",
      "stats.top": "Top conversations by message count",
      "stats.no_data": "No data",
      "account.title": "Account",
      "account.user": "User",
      "account.source": "Source",
      "account.name": "Name",
      "account.email": "Email",
      "account.uuid": "UUID",
      "account.phone": "Verified phone",
      "account.phone_none": "(none)",
      "account.file": "File",
      "account.size": "Size",
      "account.imported": "Imported",
      "account.profile": "User profile",
      "account.stats": "Counts and timeline",

      "sidebar.account": "Account info",
      "sidebar.account.sub": "User profile",
      "sidebar.stats": "Stats & overview",
      "sidebar.stats.sub": "Counts and timeline",
      "sidebar.global_memory.sub": "Global · {n} chars",
      "sidebar.project_memory.sub": "Project memory · {n} chars",

      "toast.copied": "ID copied to clipboard",
      "toast.cleared": "Cached export cleared",
      "toast.copied_short": "Copied",
      "toast.copy_blocked": "Couldn't copy — your browser blocked clipboard access",
      "toast.persist_quota": "Browser storage is full — your data is loaded for this session, but won't persist on reload.",
      "toast.persist_unavailable": "Browser storage isn't available here — data won't persist. (Chrome blocks IndexedDB on file:// URLs; serve the page over http:// to enable caching.)",

      "code.copy": "Copy",

      "help.title": "About Amber",
      "help.lede": "Amber preserves your Claude conversations the way amber preserves life — exactly as it was, readable forever, even if your account is gone.",
      "help.shortcuts": "Keyboard shortcuts",
      "help.shortcut.search": "Focus the search box",
      "help.shortcut.escape": "Clear search · close this dialog",
      "help.shortcut.help": "Open this help",
      "help.preserved": "What gets preserved",
      "help.preserved.list": [
        "Every message — text, markdown, LaTeX math, code, tables",
        "Claude's reasoning (the “Thinking” you see in the UI)",
        "Artifacts and visualization widgets, re-rendered live so charts work",
        "Every file Claude wrote you — reports, scripts, configs — with one-click download",
        "Projects · memories · design chats · account stats",
      ],
      "help.preserved.note": "Binary files Claude generates (xlsx, pdf, png, docx, pptx, zip) aren't in the export — only the script that produced them. Re-running the script reproduces the file.",
      "help.privacy": "Privacy",
      "help.privacy.body": "Everything happens in your browser. The zip is unpacked locally, every message is cleaned before render, math is typeset, and the parsed data is cached in your browser's local database. No network calls are made after the page loads. (For the curious: we use JSZip, DOMPurify, KaTeX, and IndexedDB — all open-source, all loaded from this same origin.)",
      "help.clear_cache": "Clear cached data",
      "help.confirm_clear": "Clear all cached export data from this browser?",
      "help.confirm_forget": "Forget the cached export from this browser? You'll need to drop the zip again.",

      "toggle.theme": "Toggle light / dark",
      "toggle.lang": "切换到中文",
      "toggle.help": "Help & keyboard shortcuts (?)",

      "error.bad_zip": "This file isn't a valid zip archive. Make sure you've selected the .zip Claude emailed you, not a folder or extracted file.",
      "error.not_export": "This zip doesn't look like a Claude data export — it has none of users.json / conversations.json / projects.json / memories.json. Files seen: {found}",
      "error.zip_too_large": "This file is too large ({size}). The viewer refuses anything over {max} as a safety guard. If you're sure it's a real Claude export, please file an issue.",
      "error.read_failed": "Couldn't read this file as a Claude data export.\n\n{msg}\n\nDouble-check it's the .zip Claude emailed you — it should contain users.json, conversations.json, projects.json and memories.json.",
    },
    zh: {
      "brand.tagline": "让对话比账号活得更久。",
      "brand.sub": "打开 Claude 给你的数据导出文件，在浏览器中原样还原所有对话、项目与记忆——和你在 Claude 上看到的一样。为账号被封禁、删除或冻结的那一天准备。",
      "drop.title": "把 zip 文件拖到这里",
      "drop.sub": '或<span class="link-style">点击选择</span>——通常是 Claude 邮件中的 <code>data-…batch-0000.zip</code>',
      "demo.stamp": "演示",
      "demo.meta": "9 个对话 · 2 个项目",
      "demo.cta": "拖到左边即可试用",
      "demo.aria": "演示导出——拖到左边的拖放区即可试用 Amber",
      "demo.loading": "正在加载演示数据…",
      "error.demo_failed": "无法加载演示导出。\n\n{msg}\n\n提示：请通过 http(s):// 访问本页面，而非 file:// 直接打开。",
      "loaded.hint": "检测到上次加载的数据。",
      "loaded.open": "打开",
      "loaded.clear": "清除",
      "export.hint": '还没有导出文件？前往 <a href="https://claude.ai/settings/data-privacy-controls" target="_blank" rel="noopener noreferrer">设置 → 隐私 → 导出数据</a> 申请，Claude 会将下载链接发送到你的邮箱。',
      "feature.local.title": "全程留在本地",
      "feature.local.body": "zip 文件在你的浏览器中本地解析。无服务器、无上传、无遥测——连开发者都无法访问你的数据。",
      "feature.audit.title": "三个文件就是全部",
      "feature.audit.body": "MIT 协议开源。整个应用仅由一个 HTML、一个 CSS、一个 JavaScript 文件组成——足够精简，每一行都可以亲自审阅。",
      "feature.reads.title": "什么都能读",
      "feature.reads.body": "Markdown、数学公式、代码高亮、Claude 思考链、Artifacts、可交互图表、Claude 生成的文件、记忆。",
      "footer.os": "开源 · MIT",
      "loading.zip": "正在读取 zip…",
      "loading.unzip": "正在解压…",
      "loading.user": "正在读取用户信息…",
      "loading.projects": "正在读取项目…",
      "loading.memories": "正在读取记忆…",
      "loading.conversations": "正在读取对话…",
      "loading.design": "正在读取设计对话…",

      "search.placeholder": "搜索对话…",
      "tab.chats": "对话",
      "tab.projects": "项目",
      "tab.design": "设计",
      "tab.memory": "记忆",
      "tab.account": "账号",
      "sort.updated_desc": "最近更新",
      "sort.created_desc": "最近创建",
      "sort.updated_asc": "最早更新",
      "sort.messages_desc": "消息最多",
      "sort.name_asc": "按名称排序",

      "list.conversations.one": "1 个对话",
      "list.conversations.many": "{n} 个对话",
      "list.projects.one": "1 个项目",
      "list.projects.many": "{n} 个项目",
      "list.design.one": "1 个设计对话",
      "list.design.many": "{n} 个设计对话",
      "list.of": "{total} 个里的 {visible} 个",

      "stats.summary": "{convs} 个对话 · {projects} 个项目",
      "msgs.one": "1 条",
      "msgs.many": "{n} 条",

      "conv.created": "创建于 {date}",
      "conv.updated": "· 更新于 {date}",
      "conv.show_details": "显示详情",
      "conv.export_md": "Markdown",
      "conv.export_json": "JSON",
      "conv.copy_id": "复制 ID",
      "conv.no_messages": "此对话暂无消息。",
      "conv.summary": "对话摘要",
      "conv.message.one": "1 条消息",
      "conv.message.many": "{n} 条消息",

      "msg.you": "你",
      "msg.claude": "Claude",
      "msg.thinking": "思考",
      "msg.thinking.cutoff": "（已截断）",
      "msg.thinking.truncated": "（不完整）",
      "msg.hidden.thinking": "{n} 个思考",
      "msg.hidden.tools": "{n} 个工具步骤",
      "msg.hidden.tool": "1 个工具步骤",
      "msg.hidden.suffix": "已隐藏",
      "msg.error": "此消息无法渲染。",

      "files.title": "本对话中的文件",
      "files.downloadable": "{n} 个可下载",
      "files.binary": "{n} 个二进制（不在导出中）",
      "files.note": "Claude 的导出包含文本文件（markdown、代码）以及生成二进制文件的脚本，但<strong>不包含二进制文件本身</strong>（xlsx、pdf、png、pptx、docx、zip）。在文件列表中找到对应脚本——重新运行即可还原原始文件。",
      "file.created": "已创建",
      "file.edits.one": "已创建 · 1 次编辑",
      "file.edits.many": "已创建 · {n} 次编辑",
      "file.edits_only.one": "1 次编辑",
      "file.edits_only.many": "{n} 次编辑",
      "file.presented_extra": "+ 已展示",
      "file.presented": "已展示",
      "file.referenced": "已引用",
      "file.binary_label": "二进制 · 不在导出中",
      "file.refs_only": "仅文件引用——上传的文件内容不在导出中",

      "tag.created": "创建",
      "tag.edited": "编辑",
      "tag.viewed": "查看",
      "tag.presented": "展示",
      "tag.visualization": "可视化",
      "tag.composed": "撰写消息",
      "tag.chart": "图表",
      "tag.question": "提问",

      "empty.pick": "在左侧选择一项查看。",
      "empty.no_matches.title": "无匹配结果",
      "empty.no_matches.body": "{noun}中没有匹配「{q}」的内容。",
      "empty.no_items.title": "暂无内容",
      "empty.no_items.body": "此导出中没有{noun}。",
      "empty.clear_search": "清除搜索",
      "empty.error": "渲染失败。",

      "memory.global.title": "对话记忆",
      "memory.global.tag": "全局记忆",
      "memory.project.tag": "项目记忆",
      "memory.chars": "{n} 字",
      "memory.empty": "（暂无内容）",

      "project.tag": "项目",
      "project.starter": "起始项目",
      "project.private": "私密",
      "project.docs.one": "1 个文档",
      "project.docs.many": "{n} 个文档",
      "project.system_prompt": "系统提示词",
      "project.memory": "项目记忆",
      "project.documents": "文档",
      "project.download": "下载",

      "design.tag": "设计对话",
      "design.project_label": "项目：{name}",

      "stats.title": "统计概览",
      "stats.earliest": "最早的对话",
      "stats.latest": "最新的对话",
      "stats.per_month": "每月对话数",
      "stats.top": "消息最多的对话",
      "stats.no_data": "暂无数据",
      "account.title": "账号",
      "account.user": "用户",
      "account.source": "来源",
      "account.name": "姓名",
      "account.email": "邮箱",
      "account.uuid": "UUID",
      "account.phone": "已验证手机",
      "account.phone_none": "（无）",
      "account.file": "文件",
      "account.size": "大小",
      "account.imported": "导入时间",
      "account.profile": "账号信息",
      "account.stats": "数量和时间线",

      "sidebar.account": "账号信息",
      "sidebar.account.sub": "用户资料",
      "sidebar.stats": "统计概览",
      "sidebar.stats.sub": "数量和时间线",
      "sidebar.global_memory.sub": "全局 · {n} 字",
      "sidebar.project_memory.sub": "项目记忆 · {n} 字",

      "toast.copied": "ID 已复制到剪贴板",
      "toast.cleared": "已清除缓存",
      "toast.copied_short": "已复制",
      "toast.copy_blocked": "复制失败——浏览器拒绝了剪贴板访问",
      "toast.persist_quota": "浏览器存储已满——本次会话可正常使用，但刷新后数据将丢失。",
      "toast.persist_unavailable": "无法使用浏览器存储，数据将不会保存。（Chrome 在 file:// 协议下禁用 IndexedDB；通过 http:// 访问本页面即可启用缓存。）",

      "code.copy": "复制",

      "help.title": "关于 Amber",
      "help.lede": "Amber 如同琥珀，将你与 Claude 的对话原样封存——可读、可检索，即使账号已不复存在。",
      "help.shortcuts": "键盘快捷键",
      "help.shortcut.search": "聚焦搜索框",
      "help.shortcut.escape": "清除搜索 · 关闭此对话框",
      "help.shortcut.help": "打开此帮助",
      "help.preserved": "保留范围",
      "help.preserved.list": [
        "每一条消息——文本、Markdown、LaTeX 公式、代码、表格",
        "Claude 的思考过程（界面中「思考」区域的完整内容）",
        "Artifacts 与可视化组件，实时重新渲染（包括可交互图表）",
        "Claude 生成的每个文件——报告、脚本、配置——支持一键下载",
        "项目 · 记忆 · 设计对话 · 账号统计",
      ],
      "help.preserved.note": "Claude 生成的二进制文件（xlsx、pdf、png、docx、pptx、zip）不在导出范围内——但生成这些文件的脚本被完整保留。重新运行脚本即可还原原始文件。",
      "help.privacy": "隐私",
      "help.privacy.body": "所有处理均在你的浏览器中完成。zip 在本地解压，每条消息在渲染前都经过净化，数学公式在本地排版，解析后的数据缓存在浏览器本地数据库中。页面加载完成后，不再发起任何网络请求。（实现细节：JSZip、DOMPurify、KaTeX 与 IndexedDB——均为开源库，全部从同一域加载。）",
      "help.clear_cache": "清除缓存",
      "help.confirm_clear": "清除浏览器中所有缓存的导出数据？",
      "help.confirm_forget": "清除浏览器中缓存的导出？下次将需要重新拖入 zip 文件。",

      "toggle.theme": "切换浅色 / 深色",
      "toggle.lang": "Switch to English",
      "toggle.help": "帮助与快捷键（?）",

      "error.bad_zip": "这不是一个有效的 zip 文件。请确认选择的是 Claude 邮件中的 .zip 压缩包，而非文件夹或解压后的文件。",
      "error.not_export": "此 zip 文件不是 Claude 的数据导出——其中未包含 users.json / conversations.json / projects.json / memories.json。检测到的文件：{found}",
      "error.zip_too_large": "文件过大（{size}）。出于安全考虑，超过 {max} 的文件不会被处理。如果确认这是真实的 Claude 导出，欢迎提交 issue 反馈。",
      "error.read_failed": "无法读取此文件。\n\n{msg}\n\n请确认是 Claude 邮件中的 .zip 文件——其中应包含 users.json、conversations.json、projects.json 和 memories.json。",
    },
  };

  function t(key, params) {
    const dict = I18N[state.lang] || I18N.en;
    let s = dict[key];
    if (s == null) s = I18N.en[key];
    if (s == null) return key;
    if (Array.isArray(s)) return s;
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return s;
  }

  function initLang() {
    const saved = localStorage.getItem("cdv-lang");
    if (saved === "en" || saved === "zh") { state.lang = saved; return; }
    const browserLang = (navigator.language || "en").toLowerCase();
    state.lang = browserLang.startsWith("zh") ? "zh" : "en";
  }

  // Walks the DOM and replaces text/title/placeholder for any element with data-i18n*.
  function applyI18n() {
    document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      // Static i18n HTML strings come from our own dictionary, not user input — safe.
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAriaLabel));
    });
    // Help dialog preserved-list — special case (array)
    const preservedList = document.getElementById("help-preserved-list");
    if (preservedList) {
      preservedList.innerHTML = t("help.preserved.list").map(line => `<li>${escapeHtml(line)}</li>`).join("");
    }
    // Lang toggle button labels — show the LANGUAGE you'd switch to.
    const oppositeLabel = state.lang === "zh" ? "EN" : "中";
    document.querySelectorAll(".lang-label").forEach((el) => { el.textContent = oppositeLabel; });
    document.querySelectorAll(".lang-toggle").forEach((el) => { el.title = t("toggle.lang"); });
  }

  function toggleLang() {
    state.lang = state.lang === "zh" ? "en" : "zh";
    localStorage.setItem("cdv-lang", state.lang);
    applyI18n();
    // Re-render the active dynamic views so JS-built strings update too.
    if ($("app") && !$("app").hidden) {
      renderSidebar();
      renderContent();
      updateTopbar();
      updateSourceMetaIfShown();
    }
  }

  function updateSourceMetaIfShown() {
    // Just trigger a fresh render of the current selection if one is shown.
    if (state.selectedId) renderContent();
  }

  // ----- DOM refs -----------------------------------------------------------
  const $ = (id) => document.getElementById(id);

  // ----- Marked + highlight.js wiring --------------------------------------
  function setupMarkdown() {
    if (!window.marked) return;
    marked.setOptions({
      gfm: true,
      breaks: false,
      smartypants: false,
    });
    // Custom renderer to apply highlight.js
    const renderer = new marked.Renderer();
    const origCode = renderer.code.bind(renderer);
    renderer.code = (code, lang) => {
      // marked v12 may pass an object {text, lang}. Normalize.
      if (typeof code === "object" && code !== null) {
        lang = code.lang || lang;
        code = code.text || "";
      }
      const language = (lang || "").trim().split(/\s+/)[0] || "plaintext";
      let html;
      try {
        if (window.hljs && language && hljs.getLanguage(language)) {
          html = hljs.highlight(code, { language, ignoreIllegals: true }).value;
        } else if (window.hljs) {
          html = hljs.highlightAuto(code).value;
        } else {
          html = escapeHtml(code);
        }
      } catch {
        html = escapeHtml(code);
      }
      return `<pre><code class="hljs language-${escapeHtml(language)}">${html}</code></pre>`;
    };
    marked.use({ renderer });
  }

  // ----- Helpers ------------------------------------------------------------
  const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  const safeMd = (text) => {
    // Protect $...$ and $$...$$ math from marked's processing.
    // We replace them with sentinel tokens, run marked, then restore. KaTeX's
    // auto-render handles the actual math typesetting after the DOM is built.
    const protectedText = protectMath(text || "");
    const html = window.marked ? marked.parse(protectedText.text) : escapeHtml(protectedText.text).replace(/\n/g, "<br>");
    const restored = restoreMath(html, protectedText.tokens);
    return DOMPurify.sanitize(restored, {
      ADD_ATTR: ["target", "rel", "referrerpolicy"],
      // Forbid inline `style="..."` and event-handler attributes in user content.
      // Our own template strings don't go through DOMPurify, so this only affects
      // markdown sourced from the export.
      FORBID_ATTR: ["style", "onerror", "onload", "onclick", "onmouseover", "onfocus", "formaction"],
      // Forbid <style>/<form> blocks inside markdown — neither is needed.
      FORBID_TAGS: ["style", "form", "iframe", "object", "embed"],
    });
  };

  // Hardening hook: defense-in-depth for links / form actions / dangerous URLs.
  // Runs on every DOMPurify.sanitize() call.
  function installDOMPurifyHooks() {
    if (!window.DOMPurify) return;
    const SAFE_URL = /^(https?:|mailto:|tel:|#|\/[^\/])/i;
    const isAllowedHref = (v) => {
      if (!v) return false;
      const trimmed = String(v).trim();
      // Block obvious dangers explicitly even if DOMPurify allowed them.
      if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return false;
      // Allow http(s)/mailto/tel/anchors/relative paths.
      return SAFE_URL.test(trimmed) || trimmed.startsWith("./") || trimmed.startsWith("../");
    };
    DOMPurify.addHook("afterSanitizeAttributes", (node) => {
      // Anchors: enforce safe href and add rel="noopener noreferrer" target="_blank" for external.
      if (node.tagName === "A") {
        const href = node.getAttribute("href");
        if (href && !isAllowedHref(href)) {
          node.removeAttribute("href");
        }
        const finalHref = node.getAttribute("href") || "";
        if (/^https?:/i.test(finalHref)) {
          node.setAttribute("target", "_blank");
          node.setAttribute("rel", "noopener noreferrer");
          node.setAttribute("referrerpolicy", "no-referrer");
        }
      }
      // Images: only allow http(s) and data: URLs (data is needed for embedded base64 imgs in markdown).
      if (node.tagName === "IMG") {
        const src = (node.getAttribute("src") || "").trim();
        if (!/^(https?:|data:image\/)/i.test(src)) node.removeAttribute("src");
        node.setAttribute("loading", "lazy");
        node.setAttribute("referrerpolicy", "no-referrer");
      }
      // Strip on*-style event handler attributes if anything slipped through.
      for (const attr of Array.from(node.attributes || [])) {
        if (/^on/i.test(attr.name)) node.removeAttribute(attr.name);
      }
    });
  }

  // Pull $...$ and $$...$$ out before marked parses, so marked's underscore /
  // asterisk handling doesn't mangle LaTeX commands like \_, \cdot, etc.
  function protectMath(text) {
    const tokens = [];
    // Display math: $$...$$  or  \[...\]
    // Inline math:  \(...\)  or  $...$  with strict word/space boundaries to avoid
    // eating prices like "$5 and $10" or unrelated dollar signs in prose.
    const re = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<![\w$])\$(?![\s$])((?:\\.|[^\n$])+?)(?<!\s)\$(?![\w$])/g;
    let out = text.replace(re, (m, d1, d2, i1, i2) => {
      const isDisplay = (d1 || d2) != null;
      const expr = d1 ?? d2 ?? i1 ?? i2 ?? "";
      const i = tokens.length;
      tokens.push({ display: isDisplay, expr });
      return ` MATH${i} `;
    });
    return { text: out, tokens };
  }
  function restoreMath(html, tokens) {
    return html.replace(/ MATH(\d+) /g, (_, i) => {
      const t = tokens[Number(i)];
      if (!t) return "";
      // Use delimiters that KaTeX auto-render will pick up, but the inner expression
      // is preserved literally.
      return t.display ? `$$${t.expr}$$` : `$${t.expr}$`;
    });
  }

  // Run KaTeX over an element after we've inserted markdown HTML.
  function renderMathIn(el) {
    if (!el || !window.renderMathInElement) return;
    try {
      renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "\\[", right: "\\]", display: true },
          { left: "$",  right: "$",  display: false },
          { left: "\\(", right: "\\)", display: false },
        ],
        throwOnError: false,
        // CJK + emoji are common in math content (variable labels, units). Don't warn.
        strict: "ignore",
        trust: false,
        ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"],
        ignoredClasses: ["hljs", "no-math"],
      });
    } catch (e) {
      console.warn("KaTeX render failed:", e);
    }
  }

  const formatBytes = (n) => {
    if (n < 1024) return n + " B";
    if (n < 1024 ** 2) return (n / 1024).toFixed(1) + " KB";
    if (n < 1024 ** 3) return (n / 1024 ** 2).toFixed(1) + " MB";
    return (n / 1024 ** 3).toFixed(2) + " GB";
  };

  const formatDate = (iso, mode = "long") => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    if (mode === "short") {
      return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    }
    if (mode === "relative") return relativeTime(d);
    return d.toLocaleString(undefined, {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const relativeTime = (d) => {
    const diff = Date.now() - d.getTime();
    const sec = diff / 1000;
    if (sec < 60) return "just now";
    if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
    if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
    if (sec < 86400 * 30) return `${Math.floor(sec / 86400)}d ago`;
    if (sec < 86400 * 365) return `${Math.floor(sec / (86400 * 30))}mo ago`;
    return `${Math.floor(sec / (86400 * 365))}y ago`;
  };

  // Extract a one-line preview from a conversation
  const conversationPreview = (conv) => {
    const first = (conv.chat_messages || [])[0];
    if (!first) return "(no messages)";
    return (first.text || "").trim().split("\n")[0].slice(0, 140);
  };

  // Cheap text highlight for search matches
  const highlightSearch = (text, q) => {
    if (!q) return escapeHtml(text);
    try {
      const re = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      return escapeHtml(text).replace(/&lt;|&gt;|&amp;|&quot;|&#39;/g, (m) => m).replace(re, "<mark>$1</mark>");
    } catch {
      return escapeHtml(text);
    }
  };

  const toast = (msg, ms = 2200) => {
    const el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.hidden = true; }, ms);
  };

  // ----- IndexedDB persistence ---------------------------------------------
  const DB_NAME = "claude-data-viewer";
  const STORE = "exports";
  const KEY = "current";

  const idb = {
    open() {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          req.result.createObjectStore(STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    async put(value) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(value, KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },
    async get() {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readonly");
        const req = tx.objectStore(STORE).get(KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    },
    async clear() {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },
  };

  // ----- Zip parsing -------------------------------------------------------
  // Hard upper bound on input size. Real Claude exports for power users
  // run ~200MB. 2GB gives huge headroom while preventing OOM from a malicious zip.
  const MAX_ZIP_BYTES = 2 * 1024 * 1024 * 1024;

  async function parseZipFile(file) {
    if (file.size > MAX_ZIP_BYTES) {
      throw new Error(t("error.zip_too_large", { size: formatBytes(file.size), max: formatBytes(MAX_ZIP_BYTES) }));
    }
    setLoading(t("loading.zip"));
    const buf = await file.arrayBuffer();
    setLoading(t("loading.unzip"));
    let zip;
    try {
      zip = await JSZip.loadAsync(buf);
    } catch (e) {
      throw new Error(t("error.bad_zip"));
    }

    // Sanity check: a real Claude export should contain at least users.json or conversations.json
    const expected = ["users.json", "conversations.json", "projects.json", "memories.json"];
    const present = expected.filter(p => zip.file(p));
    if (present.length === 0) {
      const found = Object.keys(zip.files).slice(0, 6).join(", ") || "nothing";
      throw new Error(t("error.not_export", { found }));
    }

    const data = {
      user: null,
      conversations: [],
      projects: [],
      memories: null,
      design_chats: [],
    };

    const readJson = async (path) => {
      const f = zip.file(path);
      if (!f) return null;
      const txt = await f.async("string");
      try { return JSON.parse(txt); }
      catch (e) { console.warn("Failed to parse", path, e); return null; }
    };

    setLoading(t("loading.user"));
    const users = await readJson("users.json");
    if (Array.isArray(users) && users[0]) data.user = users[0];

    setLoading(t("loading.projects"));
    const projects = await readJson("projects.json");
    if (Array.isArray(projects)) data.projects = projects;

    setLoading(t("loading.memories"));
    const memories = await readJson("memories.json");
    if (Array.isArray(memories) && memories[0]) data.memories = memories[0];
    else if (memories && typeof memories === "object") data.memories = memories;

    setLoading(t("loading.conversations"));
    const conversations = await readJson("conversations.json");
    if (Array.isArray(conversations)) data.conversations = conversations;

    setLoading(t("loading.design"));
    const designChatFiles = Object.keys(zip.files).filter(p => p.startsWith("design_chats/") && p.endsWith(".json"));
    for (const path of designChatFiles) {
      const dc = await readJson(path);
      if (dc) data.design_chats.push(dc);
    }

    return data;
  }

  // ----- Loading state -----------------------------------------------------
  function setLoading(text) {
    const ov = $("loading-overlay");
    if (text === false) { ov.hidden = true; return; }
    $("loading-text").textContent = text || "Loading…";
    ov.hidden = false;
  }

  // ----- Render: sidebar list ----------------------------------------------
  function getSortedItems() {
    const tab = state.activeTab;
    let items = [];
    if (tab === "conversations") items = state.conversations.slice();
    else if (tab === "projects") items = state.projects.slice();
    else if (tab === "design_chats") items = state.design_chats.slice();
    else return [];

    const cmp = (() => {
      switch (state.sortMode) {
        case "updated_desc": return (a, b) => (b.updated_at || "").localeCompare(a.updated_at || "");
        case "created_desc": return (a, b) => (b.created_at || "").localeCompare(a.created_at || "");
        case "updated_asc":  return (a, b) => (a.updated_at || "").localeCompare(b.updated_at || "");
        case "messages_desc":return (a, b) => (countMessages(b) - countMessages(a));
        case "name_asc":     return (a, b) => (itemTitle(a) || "").localeCompare(itemTitle(b) || "");
        default: return () => 0;
      }
    })();
    items.sort(cmp);

    // Apply search filter
    const q = state.searchQuery.trim().toLowerCase();
    if (q && tab === "conversations") {
      items = items.filter(c => conversationMatchesQuery(c, q));
    } else if (q && tab === "projects") {
      items = items.filter(p => (p.name || "").toLowerCase().includes(q) ||
                                (p.description || "").toLowerCase().includes(q));
    } else if (q && tab === "design_chats") {
      items = items.filter(d => (d.title || "").toLowerCase().includes(q));
    }
    return items;
  }

  function itemTitle(item) {
    return item.name || item.title || "(untitled)";
  }
  function countMessages(item) {
    return (item.chat_messages || item.messages || []).length;
  }
  function conversationMatchesQuery(conv, q) {
    if ((conv.name || "").toLowerCase().includes(q)) return true;
    for (const m of conv.chat_messages || []) {
      if ((m.text || "").toLowerCase().includes(q)) return true;
    }
    return false;
  }

  function renderSidebar() {
    const list = $("sidebar-list");
    list.innerHTML = "";
    // Show/hide filters depending on tab
    const filtersEl = $("filters");
    const isListTab = state.activeTab === "conversations" || state.activeTab === "projects" || state.activeTab === "design_chats";
    filtersEl.style.display = isListTab ? "flex" : "none";

    if (state.activeTab === "memories") {
      list.innerHTML = `
        <div class="sb-item ${state.selectedId === "global" ? "active" : ""}" data-id="global">
          <div class="sb-title">${escapeHtml(t("memory.global.title"))}</div>
          <div class="sb-meta">${escapeHtml(t("sidebar.global_memory.sub", { n: state.memories?.conversations_memory?.length || 0 }))}</div>
        </div>
        ${Object.keys(state.memories?.project_memories || {}).map(uuid => {
          const proj = state.projects.find(p => p.uuid === uuid);
          const name = proj ? proj.name : uuid.slice(0, 8) + "…";
          const len = state.memories.project_memories[uuid].length;
          return `<div class="sb-item ${state.selectedId === "proj:" + uuid ? "active" : ""}" data-id="proj:${uuid}">
            <div class="sb-title">${escapeHtml(name)}</div>
            <div class="sb-meta">${escapeHtml(t("sidebar.project_memory.sub", { n: len }))}</div>
          </div>`;
        }).join("")}
      `;
      return;
    }
    if (state.activeTab === "account") {
      list.innerHTML = `<div class="sb-item ${state.selectedId === "user" ? "active" : ""}" data-id="user">
        <div class="sb-title">${escapeHtml(t("sidebar.account"))}</div>
        <div class="sb-meta">${escapeHtml(t("sidebar.account.sub"))}</div>
      </div>
      <div class="sb-item ${state.selectedId === "stats" ? "active" : ""}" data-id="stats">
        <div class="sb-title">${escapeHtml(t("sidebar.stats"))}</div>
        <div class="sb-meta">${escapeHtml(t("sidebar.stats.sub"))}</div>
      </div>`;
      return;
    }

    const items = getSortedItems();
    updateListMeta(items.length);
    if (!items.length) {
      const q = state.searchQuery.trim();
      const nounKey = state.activeTab === "conversations" ? "tab.chats"
                    : state.activeTab === "projects" ? "tab.projects"
                    : "tab.design";
      const noun = t(nounKey).toLowerCase();
      list.innerHTML = q
        ? `<div class="sb-empty">
             <div class="sb-empty-title">${escapeHtml(t("empty.no_matches.title"))}</div>
             <div class="sb-empty-sub">${escapeHtml(t("empty.no_matches.body", { noun, q }))}</div>
             <button class="link sb-empty-clear" id="sb-clear-search">${escapeHtml(t("empty.clear_search"))}</button>
           </div>`
        : `<div class="sb-empty">
             <div class="sb-empty-title">${escapeHtml(t("empty.no_items.title"))}</div>
             <div class="sb-empty-sub">${escapeHtml(t("empty.no_items.body", { noun }))}</div>
           </div>`;
      list.querySelector("#sb-clear-search")?.addEventListener("click", () => {
        $("global-search").value = "";
        state.searchQuery = "";
        renderSidebar();
        $("global-search").focus();
      });
      return;
    }
    list.innerHTML = items.map((item) => {
      const id = item.uuid;
      const title = itemTitle(item);
      const date = item.updated_at || item.created_at;
      const meta = [];
      if (state.activeTab === "conversations" || state.activeTab === "design_chats") {
        const n = countMessages(item);
        meta.push(t(n === 1 ? "msgs.one" : "msgs.many", { n }));
      } else if (state.activeTab === "projects") {
        const n = (item.docs || []).length;
        meta.push(t(n === 1 ? "project.docs.one" : "project.docs.many", { n }));
      }
      if (date) meta.push(formatDate(date, "short"));
      return `<div class="sb-item ${state.selectedId === id ? "active" : ""}" data-id="${escapeHtml(id)}">
        <div class="sb-title">${escapeHtml(title)}</div>
        <div class="sb-meta">${meta.map(m => `<span>${escapeHtml(m)}</span>`).join('<span class="dot">·</span>')}</div>
      </div>`;
    }).join("");
  }

  // ----- Render: viewer ----------------------------------------------------
  function renderContent() {
    const root = $("content");
    if (!state.selectedId) {
      root.innerHTML = `<div class="empty-state"><p>${escapeHtml(t("empty.pick"))}</p></div>`;
      return;
    }
    try {
      if (state.activeTab === "conversations") {
        const conv = state.conversations.find(c => c.uuid === state.selectedId);
        if (!conv) return showEmpty(root, "Conversation not found.");
        root.innerHTML = renderConversation(conv);
      } else if (state.activeTab === "projects") {
        const proj = state.projects.find(p => p.uuid === state.selectedId);
        if (!proj) return showEmpty(root, "Project not found.");
        root.innerHTML = renderProject(proj);
      } else if (state.activeTab === "design_chats") {
        const dc = state.design_chats.find(d => d.uuid === state.selectedId);
        if (!dc) return showEmpty(root, "Design chat not found.");
        root.innerHTML = renderDesignChat(dc);
      } else if (state.activeTab === "memories") {
        root.innerHTML = renderMemorySelection();
      } else if (state.activeTab === "account") {
        root.innerHTML = renderAccount();
      }
    } catch (e) {
      console.error("Failed to render content", e);
      root.innerHTML = `<div class="viewer"><div class="empty-state">
        <p>${escapeHtml(t("empty.error"))}</p>
        <p style="font-family: var(--font-mono); font-size: 12px; color: var(--text-faint); margin-top: 8px">${escapeHtml(e.message || String(e))}</p>
      </div></div>`;
      return;
    }
    root.querySelectorAll("[data-action]").forEach(btn => {
      btn.addEventListener("click", () => handleAction(btn.dataset.action, btn.dataset, btn));
    });
    // CSP-compatible replacement for inline onclick="event.stopPropagation()"
    root.querySelectorAll("[data-stop-propagation]").forEach(el => {
      el.addEventListener("click", (e) => e.stopPropagation());
    });
    // Add a hover-revealed Copy button to every <pre><code> in this view.
    decorateCodeBlocks(root);
    // Mark for the soft fade-in animation.
    const v = root.querySelector(".viewer");
    if (v) v.classList.add("fade-in");
    // Defer math typesetting so the text paints first — KaTeX is the slowest part.
    requestAnimationFrame(() => renderMathIn(root));
    root.scrollTop = 0;
  }

  function showEmpty(root, msg) {
    root.innerHTML = `<div class="empty-state"><p>${escapeHtml(msg)}</p></div>`;
  }

  function renderConversation(conv) {
    const messages = conv.chat_messages || [];
    let totalDetails = 0;
    for (const m of messages) totalDetails += countHiddenBlocks(m);

    const messageHtml = messages.map(m => {
      try { return renderMessage(m); }
      catch (e) {
        console.warn("Failed to render message", m?.uuid, e);
        return `<article class="message"><header class="message-header"><span class="role-badge">error</span></header>
          <div class="message-body"><em>This message could not be rendered. <code>${escapeHtml(e.message || String(e))}</code></em></div>
        </article>`;
      }
    }).join("");

    const showDetails = state.showDetails;
    const uuid = conv.uuid || "";
    const summary = (conv.summary || "").trim();
    const files = collectFiles(messages);
    const msgCountLabel = t(messages.length === 1 ? "conv.message.one" : "conv.message.many", { n: messages.length });
    return `
      <div class="viewer ${showDetails ? "show-details" : ""}">
        <header class="viewer-header">
          <h1 class="viewer-title">${escapeHtml(conv.name || "(untitled)")}</h1>
          <div class="viewer-meta">
            <span class="pill">${escapeHtml(msgCountLabel)}</span>
            ${files.length ? `<span class="pill">${escapeHtml(t(files.length === 1 ? "project.docs.one" : "project.docs.many", { n: files.length }))}</span>` : ""}
            ${conv.created_at ? `<span>${escapeHtml(t("conv.created", { date: formatDate(conv.created_at) }))}</span>` : ""}
            ${conv.updated_at && conv.updated_at !== conv.created_at ? `<span>${escapeHtml(t("conv.updated", { date: formatDate(conv.updated_at) }))}</span>` : ""}
            ${uuid ? `<span class="pill" title="${escapeHtml(uuid)}">${escapeHtml(uuid.slice(0, 8))}</span>` : ""}
          </div>
          <div class="viewer-actions">
            ${totalDetails > 0 ? `
              <button class="switch-control" data-action="toggle-details" aria-pressed="${showDetails}">
                <span class="switch-track"><span class="switch-knob"></span></span>
                <span class="switch-label">${escapeHtml(t("conv.show_details"))}</span>
                <span class="switch-count">${totalDetails}</span>
              </button>
            ` : ""}
            <div class="action-group">
              <button class="action-btn" data-action="export-md" data-id="${escapeHtml(uuid)}">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2.5v8.2M5 7.7l3 3 3-3M3 13h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>${escapeHtml(t("conv.export_md"))}</span>
              </button>
              <button class="action-btn" data-action="export-json" data-id="${escapeHtml(uuid)}">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2.5v8.2M5 7.7l3 3 3-3M3 13h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>${escapeHtml(t("conv.export_json"))}</span>
              </button>
              <button class="action-btn" data-action="copy-link" data-id="${escapeHtml(uuid)}">
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <rect x="5.5" y="2" width="8.5" height="10" rx="1.5" stroke="currentColor" stroke-width="1.4"/>
                  <path d="M10.5 4.5h-7A1.5 1.5 0 0 0 2 6v8a1.5 1.5 0 0 0 1.5 1.5H10A1.5 1.5 0 0 0 11.5 14" stroke="currentColor" stroke-width="1.4" fill="var(--bg-elevated)"/>
                </svg>
                <span>${escapeHtml(t("conv.copy_id"))}</span>
              </button>
            </div>
          </div>
        </header>
        ${summary ? `<details class="summary-card"><summary>${escapeHtml(t("conv.summary"))}</summary><div class="summary-body markdown">${safeMd(summary)}</div></details>` : ""}
        ${files.length ? renderFileIndex(files) : ""}
        ${messages.length ? messageHtml : `<div class="empty-state"><p>${escapeHtml(t("conv.no_messages"))}</p></div>`}
      </div>
    `;
  }

  // Walk the conversation and collect every file Claude created, edited, or presented.
  // For files whose binary content isn't in the export (xlsx, pdf, png produced by
  // bash scripts and only referenced via `present_files`), we still surface the
  // entry so the user knows the file existed — but mark contentMissing=true so
  // the UI doesn't offer a (broken) download.
  function collectFiles(messages) {
    const byPath = new Map();
    const presented = []; // { path, mime, name }

    for (const m of messages) {
      for (const b of m.content || []) {
        if (b.type !== "tool_use") continue;
        const inp = b.input || {};

        if (b.name === "create_file" || b.name === "str_replace") {
          const path = inp.path || inp.file_path;
          if (!path) continue;
          if (!byPath.has(path)) {
            byPath.set(path, {
              path, fname: path.split("/").pop() || path,
              lang: languageForPath(path), edits: [], presented: false,
            });
          }
          const entry = byPath.get(path);
          if (b.name === "create_file") {
            entry.edits.push({ kind: "create", content: inp.file_text ?? inp.content ?? "" });
          } else {
            entry.edits.push({ kind: "edit", oldStr: inp.old_str ?? "", newStr: inp.new_str ?? "" });
          }
        }

        if (b.name === "present_files") {
          const paths = inp.filepaths || inp.files || inp.paths || [];
          const arr = Array.isArray(paths) ? paths : [paths];
          for (const p of arr) if (p) presented.push({ path: String(p) });
        }
      }
      // Pull mime / display-name from the present_files tool_result that often
      // follows the present_files tool_use in the same message.
      for (const b of m.content || []) {
        if (b.type !== "tool_result" || b.name !== "present_files") continue;
        for (const c of b.content || []) {
          if (c?.type === "local_resource" && c.file_path) {
            const ent = presented.find(p => p.path === c.file_path);
            if (ent) {
              ent.mime = c.mime_type || ent.mime;
              ent.name = c.name || ent.name;
            }
          }
        }
      }
    }

    // Merge presented references. If the path also appears in create_file (rare
    // for binaries), it's already complete — just mark presented. Otherwise,
    // create a stub flagged contentMissing.
    for (const p of presented) {
      if (byPath.has(p.path)) {
        byPath.get(p.path).presented = true;
      } else {
        byPath.set(p.path, {
          path: p.path,
          fname: p.path.split("/").pop() || p.path,
          lang: languageForPath(p.path),
          mime: p.mime,
          displayName: p.name,
          edits: [],
          presented: true,
          contentMissing: true,
        });
      }
    }

    return Array.from(byPath.values());
  }

  function renderFileIndex(files) {
    const recoverable = files.filter(f => !f.contentMissing).length;
    const binaryOnly  = files.filter(f =>  f.contentMissing).length;

    const items = files.map(f => {
      const editCount = f.edits.filter(e => e.kind === "edit").length;
      const created = f.edits.find(e => e.kind === "create");
      const isBinary = !!f.contentMissing;

      let metaHtml;
      if (isBinary) {
        const tagText = t(f.presented ? "file.presented" : "file.referenced");
        metaHtml = `
          <span class="file-index-tag binary">${escapeHtml(tagText)}</span>
          <span class="file-index-size binary-note">${escapeHtml(t("file.binary_label"))}</span>
        `;
      } else {
        const finalContent = computeFinalContent(f);
        const dataB64 = (() => {
          try { return btoa(unescape(encodeURIComponent(finalContent))); }
          catch { return ""; }
        })();
        const downloadHref = `data:${mimeForLang(f.lang)};base64,${dataB64}`;
        const downloadName = encodeURIComponent(f.fname);
        const sizeLabel = finalContent ? formatBytes(new Blob([finalContent]).size) : "0 B";
        const tagText = created
          ? (editCount > 0 ? t(editCount === 1 ? "file.edits.one" : "file.edits.many", { n: editCount }) : t("file.created"))
          : t(editCount === 1 ? "file.edits_only.one" : "file.edits_only.many", { n: editCount });
        const presentedTag = f.presented ? `<span class="file-index-tag muted">${escapeHtml(t("file.presented_extra"))}</span>` : "";
        metaHtml = `
          <span class="file-index-tag">${escapeHtml(tagText)}</span>
          ${presentedTag}
          <span class="file-index-size">${escapeHtml(sizeLabel)}</span>
          <a class="btn small" href="${downloadHref}" download="${downloadName}">${escapeHtml(t("project.download"))}</a>
        `;
      }

      return `<li class="file-index-item ${isBinary ? "is-binary" : ""}">
        <div class="file-index-main">
          <div class="file-index-name">${escapeHtml(f.displayName || f.fname)}</div>
          <div class="file-index-path">${escapeHtml(f.path)}</div>
          ${isBinary && f.mime ? `<div class="file-index-mime">${escapeHtml(f.mime)}</div>` : ""}
        </div>
        <div class="file-index-meta">${metaHtml}</div>
      </li>`;
    }).join("");

    const summaryBits = [];
    if (recoverable) summaryBits.push(t("files.downloadable", { n: recoverable }));
    if (binaryOnly)  summaryBits.push(t("files.binary", { n: binaryOnly }));
    const summarySub = summaryBits.length ? `<span class="file-index-sub">${summaryBits.join(" · ")}</span>` : "";

    // Note text contains <strong> from the i18n dictionary — values come from our trusted dictionary, not user input.
    const note = binaryOnly ? `<div class="file-index-note">${t("files.note")}</div>` : "";

    return `
      <details class="file-index">
        <summary>
          <span class="chevron" aria-hidden="true"></span>
          <span class="file-index-title">${escapeHtml(t("files.title"))}</span>
          <span class="file-index-count">${files.length}</span>
          ${summarySub}
        </summary>
        ${note}
        <ul class="file-index-list">${items}</ul>
      </details>
    `;
  }

  // Best-effort: latest create_file is the starting point, then apply str_replaces in order.
  // (str_replace replaces the FIRST occurrence in Claude's environment.)
  function computeFinalContent(file) {
    let content = "";
    for (const e of file.edits) {
      if (e.kind === "create") {
        content = e.content || "";
      } else if (e.kind === "edit") {
        if (content && e.oldStr && content.includes(e.oldStr)) {
          content = content.replace(e.oldStr, e.newStr || "");
        }
      }
    }
    return content;
  }

  // Count blocks that get hidden when "Show details" is off.
  // Excludes deliverables that stay visible: artifacts, visualize widgets,
  // chart_display, message_compose.
  function countHiddenBlocks(msg) {
    let n = 0;
    for (const c of msg.content || []) {
      if (c.type === "thinking") { n++; continue; }
      if (c.type === "tool_result") { n++; continue; }
      if (c.type === "tool_use") {
        // Deliverables — these stay visible even when "Show details" is off.
        if (c.name === "artifacts") continue;
        if (isVisualizeWidget(c)) continue;
        if (c.name === "chart_display_v0") continue;
        if (c.name === "message_compose_v1") continue;
        if (c.name === "create_file") continue;
        if (c.name === "str_replace") continue;
        if (c.name === "present_files") continue;
        n++;
      }
    }
    return n;
  }

  function renderMessage(msg) {
    const sender = msg.sender || msg.role || "unknown";
    const isHuman = sender === "human" || sender === "user";
    const blocks = (msg.content && Array.isArray(msg.content)) ? msg.content : null;

    let bodyHtml = "";
    if (blocks && blocks.length) {
      bodyHtml = blocks.map(renderContentBlock).join("");
    } else if (msg.text) {
      bodyHtml = `<div class="message-body">${safeMd(msg.text)}</div>`;
    }

    // Attachments
    const attachmentsHtml = (msg.attachments || []).map(renderAttachment).join("");
    const filesHtml = (msg.files || []).length
      ? `<div style="margin-top: 10px;">
           ${msg.files.map(f => `<span class="file-ref" title="${escapeHtml(f.file_uuid || "")}">${escapeHtml(f.file_name || "file")}</span>`).join("")}
           <div class="file-note">file references only — uploaded file contents are not included in the export</div>
         </div>`
      : "";

    // Hidden-blocks indicator (visible only when .viewer is NOT .show-details)
    const hiddenCount = countHiddenBlocks(msg);
    const counts = hiddenBreakdown(msg);
    const indicator = hiddenCount > 0
      ? `<button class="hidden-indicator" data-action="toggle-details">↳ ${counts.join(" · ")} ${escapeHtml(t("msg.hidden.suffix"))}</button>`
      : "";

    return `
      <article class="message ${isHuman ? "human" : "assistant"}">
        <header class="message-header">
          <span class="role-badge ${isHuman ? "human" : "assistant"}">${escapeHtml(t(isHuman ? "msg.you" : "msg.claude"))}</span>
          <span class="message-time">·  ${formatDate(msg.created_at)}</span>
        </header>
        ${bodyHtml}
        ${attachmentsHtml}
        ${filesHtml}
        ${indicator}
      </article>
    `;
  }

  function hiddenBreakdown(msg) {
    const c = { thinking: 0, tools: 0 };
    for (const b of msg.content || []) {
      if (b.type === "thinking") c.thinking++;
      else if (b.type === "tool_result") c.tools++;
      else if (b.type === "tool_use") {
        if (b.name === "artifacts" || isVisualizeWidget(b)
            || b.name === "chart_display_v0" || b.name === "message_compose_v1"
            || b.name === "create_file" || b.name === "str_replace" || b.name === "present_files") continue;
        c.tools++;
      }
    }
    const out = [];
    if (c.thinking) out.push(t("msg.hidden.thinking", { n: c.thinking }));
    if (c.tools) out.push(t(c.tools === 1 ? "msg.hidden.tool" : "msg.hidden.tools", { n: c.tools }));
    return out;
  }

  function renderContentBlock(block) {
    try {
      return _renderContentBlock(block);
    } catch (e) {
      console.warn("Failed to render content block", block?.type, e);
      return `<details class="special-block tool"><summary>Could not render ${escapeHtml(block?.type || "block")}</summary>
        <div class="block-content"><pre>${escapeHtml(JSON.stringify(block, null, 2))}</pre></div></details>`;
    }
  }

  function _renderContentBlock(block) {
    const t = block.type;
    if (t === "text") {
      return `<div class="message-body">${safeMd(block.text || "")}</div>`;
    }
    if (t === "thinking") {
      const summaries = (block.summaries || []).map(s => `<li>${escapeHtml(s.summary || "")}</li>`).join("");
      return `
        <details class="special-block thinking">
          <summary>Thinking ${block.cut_off ? "(cut off)" : ""}${block.truncated ? " (truncated)" : ""}</summary>
          <div class="block-content">
            ${summaries ? `<ul class="summaries">${summaries}</ul>` : ""}
            ${escapeHtml(block.thinking || "").replace(/\n/g, "<br>")}
          </div>
        </details>
      `;
    }
    if (t === "tool_use") {
      if (block.name === "artifacts" && block.input) return renderArtifact(block);
      if (isVisualizeWidget(block)) return renderVisualizeWidget(block);
      if (block.name === "chart_display_v0") return renderChartDisplay(block);
      if (block.name === "message_compose_v1") return renderMessageCompose(block);
      if (block.name === "ask_user_input_v0") return renderAskUserInput(block);
      if (block.name === "create_file") return renderCreateFile(block);
      if (block.name === "str_replace") return renderStrReplace(block);
      if (block.name === "view") return renderViewCall(block);
      if (block.name === "present_files") return renderPresentFiles(block);
      return renderToolUse(block);
    }
    if (t === "tool_result") {
      return renderToolResult(block);
    }
    if (t === "token_budget") {
      // Skip — internal accounting, not interesting to read.
      return "";
    }
    // Unknown type — show JSON for debugging
    return `<details class="special-block tool"><summary>Unknown block: ${escapeHtml(t || "?")}</summary>
      <div class="block-content"><pre>${escapeHtml(JSON.stringify(block, null, 2))}</pre></div></details>`;
  }

  function toolHeader(block, role /* "call" | "result" */) {
    const integration = block.integration_name;
    const message = block.message;
    const name = block.name || "(tool)";
    const verb = role === "call" ? "Tool call" : "Tool result";
    const err = role === "result" && block.is_error ? " · error" : "";
    if (integration && message) {
      return `<span class="tool-tag">${escapeHtml(integration)}</span> <span class="tool-msg">${escapeHtml(message)}</span><span class="tool-faint"> · ${escapeHtml(name)}${err}</span>`;
    }
    if (integration) {
      return `<span class="tool-tag">${escapeHtml(integration)}</span><span class="tool-faint"> · ${escapeHtml(name)}${err}</span>`;
    }
    return `<span class="tool-faint">${escapeHtml(verb)}:</span> ${escapeHtml(name)}${err}`;
  }

  function renderToolUse(block) {
    const input = block.input;
    const inputBody = input != null
      ? `<pre><code class="hljs language-json">${escapeHtml(JSON.stringify(input, null, 2))}</code></pre>`
      : "";
    const mcp = block.mcp_server_url ? `<div class="tool-meta">via MCP: <code>${escapeHtml(block.mcp_server_url)}</code></div>` : "";
    return `
      <details class="special-block tool">
        <summary>${toolHeader(block, "call")}</summary>
        <div class="block-content">
          ${mcp}
          ${inputBody}
        </div>
      </details>
    `;
  }

  function renderToolResult(block) {
    const display = renderDisplayContent(block.display_content);
    const textParts = (block.content || []).map(c => {
      if (c.type === "text") return escapeHtml(c.text || "");
      if (c.type === "image") return "<em>(image)</em>";
      return "";
    }).filter(Boolean).join("\n");
    const structured = block.structured_content
      ? `<div class="tool-meta">structured: <code>${escapeHtml(typeof block.structured_content === "string" ? block.structured_content : JSON.stringify(block.structured_content))}</code></div>`
      : "";
    const mcp = block.mcp_server_url ? `<div class="tool-meta">via MCP: <code>${escapeHtml(block.mcp_server_url)}</code></div>` : "";
    return `
      <details class="special-block tool">
        <summary>${toolHeader(block, "result")}</summary>
        <div class="block-content">
          ${mcp}
          ${display}
          ${textParts ? `<pre class="tool-text">${textParts}</pre>` : ""}
          ${structured}
        </div>
      </details>
    `;
  }

  // Render the structured `display_content` payload Claude uses for tool results.
  // Shapes seen: rich_link, rich_content, text, table, json_block.
  function renderDisplayContent(dc) {
    if (!dc) return "";
    try {
      if (Array.isArray(dc)) return dc.map(renderDisplayContent).join("");
      const t = dc.type;
      if (t === "text") return `<div class="dc-text">${safeMd(dc.text || "")}</div>`;
      if (t === "json_block") {
        const code = dc.json_block || "";
        return `<pre><code class="hljs language-json">${escapeHtml(code)}</code></pre>`;
      }
      if (t === "rich_link") return renderRichLink(dc.link, dc.is_trusted);
      if (t === "rich_content") return (dc.content || []).map(item => renderRichLink(item, false)).join("");
      if (t === "table") {
        const rows = dc.table || [];
        const trs = rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(typeof c === "string" ? c : JSON.stringify(c))}</td>`).join("")}</tr>`).join("");
        return `<table class="dc-table">${trs}</table>`;
      }
      // Unknown shape — dump as JSON
      return `<pre>${escapeHtml(JSON.stringify(dc, null, 2))}</pre>`;
    } catch (e) {
      return `<div class="tool-meta">display_content: (could not render)</div>`;
    }
  }

  function renderRichLink(link, isTrusted) {
    if (!link) return "";
    const title = link.title || link.url || "(untitled)";
    const rawUrl = link.url || "";
    const url = isSafeHttpUrl(rawUrl) ? rawUrl : "";
    const rawIcon = link.icon_url || "";
    const iconUrl = isSafeImgUrl(rawIcon) ? rawIcon : "";
    const subtitles = (link.subtitles || []).filter(Boolean);
    const icon = iconUrl
      ? `<img class="rl-icon" src="${escapeHtml(iconUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<span class="rl-icon-fallback"></span>`;
    const titleHtml = url
      ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${escapeHtml(title)}</a>`
      : escapeHtml(title);
    return `
      <div class="rich-link">
        ${icon}
        <div class="rl-body">
          <div class="rl-title">${titleHtml}</div>
          ${url ? `<div class="rl-url">${escapeHtml(url)}</div>` : ""}
          ${subtitles.length ? `<div class="rl-sub">${subtitles.map(escapeHtml).join(" · ")}</div>` : ""}
        </div>
      </div>
    `;
  }

  // Tiny URL gatekeepers — used outside the DOMPurify hook for places we build raw HTML.
  function isSafeHttpUrl(u) {
    if (!u || typeof u !== "string") return false;
    return /^https?:\/\//i.test(u.trim());
  }
  function isSafeImgUrl(u) {
    if (!u || typeof u !== "string") return false;
    const t = u.trim();
    return /^https?:\/\//i.test(t) || /^data:image\//i.test(t);
  }

  // ---- Visualize widget (visualize:show_widget) ----------------------------
  // Claude embeds chart/SVG/HTML widgets via the "visualize" integration.
  // We render the widget_code in a sandboxed iframe so scripts can run safely.
  function isVisualizeWidget(block) {
    if (!block || !block.input) return false;
    if (block.name === "visualize:show_widget") return true;
    if (block.integration_name === "visualize" && /show_widget/.test(block.name || "")) return true;
    return false;
  }

  function renderVisualizeWidget(block) {
    const inp = block.input || {};
    const title = inp.title || "(visualization)";
    const widgetCode = inp.widget_code || "";
    const loadingMsgs = (inp.loading_messages || []).filter(Boolean);

    if (!widgetCode) {
      return `<div class="special-block widget"><div class="block-content tool-meta">Visualization (no widget_code)</div></div>`;
    }

    const isDark = document.documentElement.dataset.theme === "dark";
    const iframeDoc = buildWidgetDoc(widgetCode, isDark);
    // srcdoc encodes the document. We only need to escape & and " for the attribute.
    const srcdoc = iframeDoc.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

    const subtitle = loadingMsgs.length
      ? `<div class="widget-subtitles">${loadingMsgs.map(m => `<span>${escapeHtml(m)}</span>`).join("")}</div>`
      : "";

    return `
      <section class="special-block widget">
        <header class="widget-header">
          <span class="widget-tag">Visualization</span>
          <span class="widget-title">${escapeHtml(title)}</span>
        </header>
        ${subtitle}
        <iframe
          class="widget-iframe"
          sandbox="allow-scripts"
          loading="lazy"
          referrerpolicy="no-referrer"
          srcdoc="${srcdoc}"
          title="${escapeHtml(title)}"
        ></iframe>
        <details class="widget-source">
          <summary>Show source</summary>
          <pre><code class="hljs language-html">${escapeHtml(widgetCode)}</code></pre>
        </details>
      </section>
    `;
  }

  // Wrap raw widget code in a complete HTML document with the CSS variables
  // Claude's widgets typically reference. Color scheme follows the viewer's theme.
  function buildWidgetDoc(widgetCode, isDark) {
    const vars = isDark ? `
      --color-text-primary: #ece8e0;
      --color-text-secondary: #a09b91;
      --color-text-tertiary: #6e6961;
      --color-bg-primary: #1a1816;
      --color-bg-secondary: #221f1c;` : `
      --color-text-primary: #1f1d1a;
      --color-text-secondary: #6b6962;
      --color-text-tertiary: #9a978f;
      --color-bg-primary: #ffffff;
      --color-bg-secondary: #fafaf7;`;
    return `<!doctype html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  :root {${vars}
    --font-sans: -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    --font-serif: "Charter", "Iowan Old Style", "Georgia", "Songti SC", serif;
    --font-mono: ui-monospace, "SF Mono", "JetBrains Mono", "Menlo", "Consolas", monospace;
  }
  html, body { margin: 0; padding: 0; }
  body { padding: 12px; font-family: var(--font-sans); color: var(--color-text-primary); background: var(--color-bg-primary); -webkit-font-smoothing: antialiased; }
  svg { max-width: 100%; height: auto; }
</style>
</head><body>${widgetCode}</body></html>`;
  }

  // ---- Other named tools -----------------------------------------------------
  function renderChartDisplay(block) {
    const inp = block.input || {};
    const title = inp.title || "Chart";
    const xData = inp.xAxis?.data || [];
    const series = Array.isArray(inp.series) ? inp.series : [];
    const summary = `<span class="tool-tag">Chart</span> <span class="tool-msg">${escapeHtml(title)}</span><span class="tool-faint"> · ${escapeHtml(inp.style || "")}</span>`;
    const head = `<tr><th></th>${(series || []).map(s => `<th>${escapeHtml(s?.name || "")}</th>`).join("")}</tr>`;
    const rows = xData.slice(0, 100).map((x, i) => {
      const cells = series.map(s => `<td>${escapeHtml(String((s?.values || [])[i] ?? ""))}</td>`).join("");
      return `<tr><td>${escapeHtml(String(x))}</td>${cells}</tr>`;
    }).join("");
    const more = xData.length > 100 ? `<div class="tool-meta">… ${xData.length - 100} more rows</div>` : "";
    return `
      <details class="special-block widget" open>
        <summary>${summary}</summary>
        <div class="block-content">
          <div class="tool-meta">${escapeHtml(inp.yAxis?.title || "")}${inp.yAxis?.min != null ? ` · min ${inp.yAxis.min}` : ""}</div>
          <table class="dc-table chart-table"><thead>${head}</thead><tbody>${rows}</tbody></table>
          ${more}
        </div>
      </details>
    `;
  }

  function renderMessageCompose(block) {
    const inp = block.input || {};
    const title = inp.summary_title || "Composed message";
    const variants = Array.isArray(inp.variants) ? inp.variants : [];
    const summary = `<span class="tool-tag">Composed message</span> <span class="tool-msg">${escapeHtml(title)}</span>`;
    const items = variants.map(v => `
      <div class="compose-variant">
        <div class="compose-label">${escapeHtml(v?.label || "")}</div>
        <div class="message-body">${safeMd(v?.body || "")}</div>
      </div>
    `).join("");
    return `
      <details class="special-block widget" open>
        <summary>${summary}</summary>
        <div class="block-content">${items || `<pre>${escapeHtml(JSON.stringify(inp, null, 2))}</pre>`}</div>
      </details>
    `;
  }

  function renderAskUserInput(block) {
    const inp = block.input || {};
    const questions = Array.isArray(inp.questions) ? inp.questions : [];
    const summary = `<span class="tool-tag">Question</span><span class="tool-faint"> · ${questions.length} question${questions.length === 1 ? "" : "s"}</span>`;
    const items = questions.map(q => {
      const opts = Array.isArray(q?.options) ? q.options : [];
      return `
        <div class="ask-question">
          <div class="ask-q">${escapeHtml(q?.question || "")} <span class="tool-faint">(${escapeHtml(q?.type || "")})</span></div>
          ${opts.length ? `<ul class="ask-opts">${opts.map(o => `<li>${escapeHtml(String(o))}</li>`).join("")}</ul>` : ""}
        </div>
      `;
    }).join("");
    return `
      <details class="special-block tool">
        <summary>${summary}</summary>
        <div class="block-content">${items || `<pre>${escapeHtml(JSON.stringify(inp, null, 2))}</pre>`}</div>
      </details>
    `;
  }

  // ---- File operation tools (create_file, view, str_replace, present_files)
  // Claude's computer-use environment: these tool calls preserve full file
  // content in the export. We render them as proper files instead of JSON dumps.
  function renderCreateFile(block) {
    const inp = block.input || {};
    const path = inp.path || inp.file_path || "(no path)";
    const text = inp.file_text ?? inp.content ?? "";
    const description = inp.description || "";
    const fname = path.split("/").pop() || path;
    const lang = languageForPath(path);
    return renderFilePanel({
      tag: "Created",
      path, fname, lang, content: text, description,
    });
  }

  function renderStrReplace(block) {
    const inp = block.input || {};
    const path = inp.path || inp.file_path || "(no path)";
    const fname = path.split("/").pop() || path;
    const oldStr = inp.old_str ?? "";
    const newStr = inp.new_str ?? "";
    const description = inp.description || "";
    const summary = `<span class="tool-tag">Edited</span> <span class="tool-msg file-path">${escapeHtml(fname)}</span><span class="tool-faint"> · ${escapeHtml(path)}</span>`;
    return `
      <details class="special-block widget file-edit">
        <summary>${summary}</summary>
        <div class="block-content">
          ${description ? `<div class="tool-meta">${escapeHtml(description)}</div>` : ""}
          <div class="diff">
            <div class="diff-pane diff-old">
              <div class="diff-head">− removed</div>
              <pre><code class="hljs">${escapeHtml(oldStr)}</code></pre>
            </div>
            <div class="diff-pane diff-new">
              <div class="diff-head">+ added</div>
              <pre><code class="hljs">${escapeHtml(newStr)}</code></pre>
            </div>
          </div>
        </div>
      </details>
    `;
  }

  function renderViewCall(block) {
    const inp = block.input || {};
    const path = inp.path || inp.file_path || "(no path)";
    const fname = path.split("/").pop() || path;
    return `
      <details class="special-block tool file-view">
        <summary><span class="tool-tag">Viewed</span> <span class="tool-msg file-path">${escapeHtml(fname)}</span><span class="tool-faint"> · ${escapeHtml(path)}</span></summary>
        <div class="block-content">
          <div class="tool-meta">The actual file content appears in the next tool result block.</div>
        </div>
      </details>
    `;
  }

  function renderPresentFiles(block) {
    const inp = block.input || {};
    const paths = inp.filepaths || inp.files || inp.paths || [];
    const items = (Array.isArray(paths) ? paths : [paths]).filter(Boolean).map(p => {
      const name = String(p).split("/").pop();
      return `<li><span class="file-path">${escapeHtml(name)}</span> <span class="tool-faint">${escapeHtml(p)}</span></li>`;
    }).join("");
    return `
      <details class="special-block tool" open>
        <summary><span class="tool-tag">Presented</span><span class="tool-faint"> · ${paths.length} file${paths.length === 1 ? "" : "s"}</span></summary>
        <div class="block-content"><ul class="file-list">${items}</ul></div>
      </details>
    `;
  }

  // Generic file panel: header with path + download, body with highlighted code.
  function renderFilePanel({ tag, path, fname, lang, content, description }) {
    const sizeLabel = content ? formatBytes(new Blob([content]).size) : "0 B";
    let highlighted;
    try {
      highlighted = window.hljs && lang && hljs.getLanguage(lang)
        ? hljs.highlight(content, { language: lang, ignoreIllegals: true }).value
        : escapeHtml(content);
    } catch { highlighted = escapeHtml(content); }
    const isMd = (lang === "markdown");
    const renderedMd = isMd ? safeMd(content) : "";
    const dataB64 = (() => {
      try { return btoa(unescape(encodeURIComponent(content || ""))); }
      catch { return ""; }
    })();
    const downloadHref = `data:${mimeForLang(lang)};base64,${dataB64}`;
    const downloadName = encodeURIComponent(fname || "file");
    return `
      <details class="special-block widget file-panel" open>
        <summary>
          <span class="tool-tag">${escapeHtml(tag || "File")}</span>
          <span class="tool-msg file-path">${escapeHtml(fname)}</span>
          <span class="tool-faint"> · ${escapeHtml(path)} · ${escapeHtml(sizeLabel)}</span>
        </summary>
        <div class="block-content file-panel-body">
          ${description ? `<div class="tool-meta">${escapeHtml(description)}</div>` : ""}
          <div class="file-panel-actions">
            <a class="btn primary" href="${downloadHref}" download="${downloadName}">Download</a>
            ${isMd ? `<button class="btn" data-action="toggle-md-render" data-mode="rendered">Show rendered ⇄ source</button>` : ""}
          </div>
          ${isMd
            ? `<div class="file-panel-rendered memory-block markdown">${renderedMd}</div>
               <div class="file-panel-source" hidden><pre><code class="hljs language-markdown">${highlighted}</code></pre></div>`
            : `<pre><code class="hljs language-${escapeHtml(lang || "plaintext")}">${highlighted}</code></pre>`}
        </div>
      </details>
    `;
  }

  function languageForPath(path) {
    const m = /\.([A-Za-z0-9]+)$/.exec(path || "");
    if (!m) return "plaintext";
    const ext = m[1].toLowerCase();
    const map = {
      md: "markdown", markdown: "markdown",
      js: "javascript", mjs: "javascript", cjs: "javascript",
      ts: "typescript", tsx: "tsx", jsx: "jsx",
      py: "python", rb: "ruby", rs: "rust", go: "go",
      c: "c", h: "c", cpp: "cpp", cc: "cpp", hpp: "cpp",
      java: "java", kt: "kotlin", swift: "swift",
      sh: "bash", bash: "bash", zsh: "bash",
      json: "json", yml: "yaml", yaml: "yaml", toml: "toml",
      xml: "xml", html: "xml", htm: "xml", svg: "xml",
      css: "css", scss: "scss",
      sql: "sql",
      txt: "plaintext", log: "plaintext",
    };
    return map[ext] || ext;
  }

  function mimeForLang(lang) {
    const map = {
      markdown: "text/markdown",
      javascript: "text/javascript",
      typescript: "text/typescript",
      python: "text/x-python",
      json: "application/json",
      xml: "application/xml",
      html: "text/html",
      css: "text/css",
    };
    return map[lang] || "text/plain";
  }

  function renderArtifact(block) {
    const inp = block.input || {};
    const cmd = inp.command || "";
    const title = inp.title || inp.id || "(artifact)";
    const lang = artifactLanguage(inp.type, inp.language);
    const code = inp.content || "";
    const meta = [
      cmd ? `<span class="pill">${escapeHtml(cmd)}</span>` : "",
      inp.type ? `<span class="pill">${escapeHtml(inp.type)}</span>` : "",
      lang ? `<span class="pill">${escapeHtml(lang)}</span>` : "",
      inp.id ? `<span class="pill" title="ID">${escapeHtml(inp.id)}</span>` : "",
    ].filter(Boolean).join("");
    let highlighted;
    try {
      highlighted = window.hljs && hljs.getLanguage(lang)
        ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
        : escapeHtml(code);
    } catch { highlighted = escapeHtml(code); }
    return `
      <details class="special-block artifact" open>
        <summary>📄 Artifact: ${escapeHtml(title)}</summary>
        <div class="block-content">
          <div class="artifact-meta">${meta}</div>
          <div class="artifact-content"><pre><code class="hljs language-${escapeHtml(lang)}">${highlighted}</code></pre></div>
        </div>
      </details>
    `;
  }

  function artifactLanguage(type, langHint) {
    if (langHint) return langHint;
    if (!type) return "plaintext";
    // Map artifact MIME-style type to language
    if (type === "application/vnd.ant.code") return langHint || "plaintext";
    if (type === "text/html" || type === "text/html;charset=utf-8") return "html";
    if (type === "image/svg+xml") return "xml";
    if (type === "application/vnd.ant.react") return "jsx";
    if (type === "application/vnd.ant.mermaid") return "mermaid";
    if (type === "text/markdown") return "markdown";
    return "plaintext";
  }

  function renderAttachment(att) {
    const name = att.file_name || "(attachment)";
    const size = att.file_size != null ? formatBytes(att.file_size) : "";
    const type = att.file_type || "";
    const content = att.extracted_content || "";
    const head = `<span class="att-name">${escapeHtml(name || "attachment")}</span>
                  <span class="att-meta">${[type, size].filter(Boolean).join(" · ")}</span>`;
    if (!content) {
      return `<details class="attachment-card"><summary>${head}</summary></details>`;
    }
    return `<details class="attachment-card"><summary>${head}</summary><pre>${escapeHtml(content)}</pre></details>`;
  }

  function renderProject(proj) {
    const memoryText = state.memories?.project_memories?.[proj.uuid] || "";
    const docCount = (proj.docs || []).length;
    return `
      <div class="viewer">
        <header class="viewer-header">
          <h1 class="viewer-title">${escapeHtml(proj.name || "(untitled project)")}</h1>
          <div class="viewer-meta">
            <span class="pill">${escapeHtml(t("project.tag"))}</span>
            ${proj.is_starter_project === "True" || proj.is_starter_project === true ? `<span class="pill">${escapeHtml(t("project.starter"))}</span>` : ""}
            ${proj.is_private === "True" || proj.is_private === true ? `<span class="pill">${escapeHtml(t("project.private"))}</span>` : ""}
            <span>${escapeHtml(t(docCount === 1 ? "project.docs.one" : "project.docs.many", { n: docCount }))}</span>
            ${proj.created_at ? `<span>${escapeHtml(t("conv.created", { date: formatDate(proj.created_at) }))}</span>` : ""}
            ${proj.updated_at && proj.updated_at !== proj.created_at ? `<span>${escapeHtml(t("conv.updated", { date: formatDate(proj.updated_at) }))}</span>` : ""}
          </div>
        </header>

        ${proj.description ? `<div class="message-body" style="font-size:14px; color:var(--text-muted)">${safeMd(proj.description)}</div>` : ""}

        ${proj.prompt_template ? `
          <h2 class="section-header">${escapeHtml(t("project.system_prompt"))}</h2>
          <div class="memory-block code">${escapeHtml(proj.prompt_template)}</div>
        ` : ""}

        ${memoryText ? `
          <h2 class="section-header">${escapeHtml(t("project.memory"))}</h2>
          <div class="memory-block markdown">${safeMd(memoryText)}</div>
        ` : ""}

        ${(proj.docs || []).length ? `
          <h2 class="section-header">${escapeHtml(t("project.documents"))}</h2>
          ${proj.docs.map(renderProjectDoc).join("")}
        ` : ""}
      </div>
    `;
  }

  function renderProjectDoc(doc) {
    const filename = doc.filename || "untitled";
    const content = doc.content || "";
    const looksMd = filename.endsWith(".md") || filename.endsWith(".markdown");
    const body = looksMd
      ? safeMd(content)
      : `<pre style="white-space: pre-wrap; margin: 0; font-family: var(--font-mono); font-size: 12.5px;">${escapeHtml(content)}</pre>`;
    const sizeLabel = content ? formatBytes(new Blob([content]).size) : "0 B";
    const lang = languageForPath(filename);
    const dataB64 = (() => {
      try { return btoa(unescape(encodeURIComponent(content))); }
      catch { return ""; }
    })();
    const downloadHref = `data:${mimeForLang(lang)};base64,${dataB64}`;
    const downloadName = encodeURIComponent(filename);
    return `
      <details class="project-doc">
        <summary>
          <span class="doc-name">${escapeHtml(filename)}</span>
          <span class="doc-size">${escapeHtml(sizeLabel)}</span>
          <a class="btn small project-doc-download"
             href="${downloadHref}" download="${downloadName}"
             data-stop-propagation
             title="${escapeHtml(t("project.download"))} — ${escapeHtml(filename)}">
            ${escapeHtml(t("project.download"))}
          </a>
        </summary>
        <div class="doc-content">${body}</div>
      </details>
    `;
  }

  function renderDesignChat(dc) {
    const messages = dc.messages || [];
    const project = dc.project || {};
    const messageHtml = messages.map(m => {
      try { return renderDesignMessage(m); }
      catch (e) {
        console.warn("Failed to render design message", m?.uuid, e);
        return `<article class="message"><div class="message-body"><em>This message could not be rendered.</em></div></article>`;
      }
    }).join("");
    return `
      <div class="viewer">
        <header class="viewer-header">
          <h1 class="viewer-title">${escapeHtml(dc.title || t("design.tag"))}</h1>
          <div class="viewer-meta">
            <span class="pill">${escapeHtml(t("design.tag"))}</span>
            ${project.name ? `<span>${escapeHtml(t("design.project_label", { name: project.name }))}</span>` : ""}
            <span>${escapeHtml(t(messages.length === 1 ? "conv.message.one" : "conv.message.many", { n: messages.length }))}</span>
            ${dc.created_at ? `<span>${escapeHtml(t("conv.created", { date: formatDate(dc.created_at) }))}</span>` : ""}
            ${dc.updated_at && dc.updated_at !== dc.created_at ? `<span>${escapeHtml(t("conv.updated", { date: formatDate(dc.updated_at) }))}</span>` : ""}
          </div>
        </header>
        ${messages.length ? messageHtml : `<div class="empty-state"><p>${escapeHtml(t("conv.no_messages"))}</p></div>`}
      </div>
    `;
  }

  function renderDesignMessage(msg) {
    const c = msg.content || {};
    const role = c.role || msg.role || "assistant";
    const isHuman = role === "user" || role === "human";
    const author = isHuman ? (c.authorName || "You") : "Claude";
    const ts = c.timestamp || msg.created_at;

    let body = "";
    if (c.contentBlocks && Array.isArray(c.contentBlocks)) {
      body = c.contentBlocks.map(renderDesignContentBlock).join("");
    } else if (typeof c.content === "string") {
      body = `<div class="message-body">${safeMd(c.content)}</div>`;
    }

    const atts = (c.attachments || []).map(att => {
      if (att.content) {
        return `<details class="attachment-card"><summary><span class="att-name">${escapeHtml(att.name || att.id || "attachment")}</span><span class="att-meta">${escapeHtml(att.type || "")}</span></summary><pre>${escapeHtml(att.content)}</pre></details>`;
      }
      return `<div class="file-ref">${escapeHtml(att.name || att.id || "attachment")}</div>`;
    }).join("");

    return `
      <article class="message ${isHuman ? "human" : "assistant"}">
        <header class="message-header">
          <span class="role-badge ${isHuman ? "human" : "assistant"}">${escapeHtml(author)}</span>
          <span class="message-time">${formatDate(ts)}</span>
        </header>
        ${body}
        ${atts}
      </article>
    `;
  }

  function renderDesignContentBlock(cb) {
    try { return _renderDesignContentBlock(cb); }
    catch (e) {
      return `<details class="special-block tool"><summary>Could not render</summary><div class="block-content"><pre>${escapeHtml(JSON.stringify(cb, null, 2))}</pre></div></details>`;
    }
  }
  function _renderDesignContentBlock(cb) {
    if (cb.type === "text") return `<div class="message-body">${safeMd(cb.text || "")}</div>`;
    if (cb.type === "tool_call") {
      const tc = cb.toolCall || {};
      const name = tc.name || tc.type || "tool";
      const input = tc.input ? JSON.stringify(tc.input, null, 2) : "";
      const output = tc.output != null ? String(tc.output) : "";
      return `
        <details class="special-block tool">
          <summary>🔧 ${escapeHtml(name)}${tc.type ? ` <span style="opacity:0.6">(${escapeHtml(tc.type)})</span>` : ""}</summary>
          <div class="block-content">
            ${input ? `<div style="font-size:11px;color:var(--text-faint);margin-bottom:4px">input</div><pre><code class="hljs language-json">${escapeHtml(input)}</code></pre>` : ""}
            ${output ? `<div style="font-size:11px;color:var(--text-faint);margin:8px 0 4px">output</div><pre style="white-space:pre-wrap;margin:0">${escapeHtml(output)}</pre>` : ""}
          </div>
        </details>
      `;
    }
    return `<details class="special-block tool"><summary>${escapeHtml(cb.type || "block")}</summary><div class="block-content"><pre>${escapeHtml(JSON.stringify(cb, null, 2))}</pre></div></details>`;
  }

  function renderMemorySelection() {
    if (!state.selectedId || state.selectedId === "global") {
      const memText = state.memories?.conversations_memory || "";
      return `<div class="viewer">
        <header class="viewer-header">
          <h1 class="viewer-title">${escapeHtml(t("memory.global.title"))}</h1>
          <div class="viewer-meta">
            <span class="pill">${escapeHtml(t("memory.global.tag"))}</span>
            <span>${escapeHtml(t("memory.chars", { n: memText.length }))}</span>
          </div>
        </header>
        ${memText ? `<div class="memory-block markdown">${safeMd(memText)}</div>` : `<p>${escapeHtml(t("memory.empty"))}</p>`}
      </div>`;
    }
    if (state.selectedId.startsWith("proj:")) {
      const uuid = state.selectedId.slice(5);
      const proj = state.projects.find(p => p.uuid === uuid);
      const memText = state.memories?.project_memories?.[uuid] || "";
      return `<div class="viewer">
        <header class="viewer-header">
          <h1 class="viewer-title">${escapeHtml(proj?.name || uuid)}</h1>
          <div class="viewer-meta">
            <span class="pill">${escapeHtml(t("memory.project.tag"))}</span>
            <span>${escapeHtml(t("memory.chars", { n: memText.length }))}</span>
          </div>
        </header>
        <div class="memory-block markdown">${safeMd(memText)}</div>
      </div>`;
    }
    return "";
  }

  function renderAccount() {
    if (state.selectedId === "stats") return renderStats();
    const u = state.user || {};
    const meta = state.sourceMeta || {};
    return `<div class="viewer">
      <header class="viewer-header">
        <h1 class="viewer-title">${escapeHtml(t("account.title"))}</h1>
        <div class="viewer-meta"><span class="pill">${escapeHtml(t("account.profile"))}</span></div>
      </header>
      <div class="memory-card">
        <div class="memory-card-header">${escapeHtml(t("account.user"))}</div>
        <div class="memory-card-body" style="font-family: var(--font-sans); white-space: normal;">
          <div class="kv-row"><div class="k">${escapeHtml(t("account.name"))}</div><div class="v">${escapeHtml(u.full_name || "—")}</div></div>
          <div class="kv-row"><div class="k">${escapeHtml(t("account.email"))}</div><div class="v">${escapeHtml(u.email_address || "—")}</div></div>
          <div class="kv-row"><div class="k">${escapeHtml(t("account.uuid"))}</div><div class="v"><code>${escapeHtml(u.uuid || "—")}</code></div></div>
          <div class="kv-row"><div class="k">${escapeHtml(t("account.phone"))}</div><div class="v">${escapeHtml(u.verified_phone_number || t("account.phone_none"))}</div></div>
        </div>
      </div>
      <div class="memory-card">
        <div class="memory-card-header">${escapeHtml(t("account.source"))}</div>
        <div class="memory-card-body" style="font-family: var(--font-sans); white-space: normal;">
          <div class="kv-row"><div class="k">${escapeHtml(t("account.file"))}</div><div class="v">${escapeHtml(meta.fileName || "—")}</div></div>
          <div class="kv-row"><div class="k">${escapeHtml(t("account.size"))}</div><div class="v">${meta.fileSize ? formatBytes(meta.fileSize) : "—"}</div></div>
          <div class="kv-row"><div class="k">${escapeHtml(t("account.imported"))}</div><div class="v">${meta.importedAt ? formatDate(meta.importedAt) : "—"}</div></div>
        </div>
      </div>
    </div>`;
  }

  function renderStats() {
    const totalMessages = state.conversations.reduce((sum, c) => sum + (c.chat_messages?.length || 0), 0);
    const dates = state.conversations
      .map(c => c.created_at)
      .filter(Boolean)
      .map(d => new Date(d))
      .filter(d => !isNaN(d.getTime()))
      .sort((a, b) => a - b);
    const earliest = dates[0];
    const latest = dates[dates.length - 1];

    // Histogram by month
    const monthCounts = {};
    for (const d of dates) {
      const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
      monthCounts[k] = (monthCounts[k] || 0) + 1;
    }
    const months = Object.keys(monthCounts).sort();
    const max = Math.max(1, ...Object.values(monthCounts));
    const bars = months.map(m => `
      <div style="display:flex;align-items:center;gap:8px;font-size:11px">
        <div style="width:60px;color:var(--text-muted);font-variant-numeric:tabular-nums">${m}</div>
        <div style="flex:1;height:14px;background:var(--bg-sunken);border-radius:3px;position:relative">
          <div style="position:absolute;inset:0;width:${(monthCounts[m] / max * 100).toFixed(1)}%;background:var(--accent);border-radius:3px"></div>
        </div>
        <div style="width:40px;text-align:right;color:var(--text-muted);font-variant-numeric:tabular-nums">${monthCounts[m]}</div>
      </div>
    `).join("");

    // Top conversations by message count
    const top = state.conversations.slice().sort((a, b) => (b.chat_messages?.length || 0) - (a.chat_messages?.length || 0)).slice(0, 10);
    const topHtml = top.map(c => `
      <div class="kv-row">
        <div class="k" style="min-width:50px;font-variant-numeric:tabular-nums">${c.chat_messages?.length || 0} msgs</div>
        <div class="v"><a href="#" data-action="goto" data-tab="conversations" data-id="${escapeHtml(c.uuid)}">${escapeHtml(c.name || "(untitled)")}</a></div>
      </div>
    `).join("");

    const convCount = state.conversations.length;
    const projCount = state.projects.length;
    const designCount = state.design_chats.length;
    return `<div class="viewer">
      <header class="viewer-header">
        <h1 class="viewer-title">${escapeHtml(t("stats.title"))}</h1>
        <div class="viewer-meta">
          <span class="pill">${escapeHtml(t(convCount === 1 ? "list.conversations.one" : "list.conversations.many", { n: convCount }))}</span>
          <span class="pill">${escapeHtml(t(totalMessages === 1 ? "conv.message.one" : "conv.message.many", { n: totalMessages }))}</span>
          <span class="pill">${escapeHtml(t(projCount === 1 ? "list.projects.one" : "list.projects.many", { n: projCount }))}</span>
          <span class="pill">${escapeHtml(t(designCount === 1 ? "list.design.one" : "list.design.many", { n: designCount }))}</span>
        </div>
      </header>
      <div class="kv-row"><div class="k">${escapeHtml(t("stats.earliest"))}</div><div class="v">${earliest ? formatDate(earliest.toISOString()) : "—"}</div></div>
      <div class="kv-row"><div class="k">${escapeHtml(t("stats.latest"))}</div><div class="v">${latest ? formatDate(latest.toISOString()) : "—"}</div></div>
      <h2 class="section-header">${escapeHtml(t("stats.per_month"))}</h2>
      <div style="display:flex;flex-direction:column;gap:4px">${bars || `<p>${escapeHtml(t("stats.no_data"))}</p>`}</div>
      <h2 class="section-header">${escapeHtml(t("stats.top"))}</h2>
      <div>${topHtml}</div>
    </div>`;
  }

  // ----- Actions -----------------------------------------------------------
  function handleAction(action, data, btn) {
    if (action === "export-md") {
      const conv = state.conversations.find(c => c.uuid === data.id);
      if (conv) downloadFile(`${slugify(conv.name || conv.uuid)}.md`, conversationToMarkdown(conv), "text/markdown");
    } else if (action === "export-json") {
      const conv = state.conversations.find(c => c.uuid === data.id);
      if (conv) downloadFile(`${slugify(conv.name || conv.uuid)}.json`, JSON.stringify(conv, null, 2), "application/json");
    } else if (action === "copy-link") {
      navigator.clipboard.writeText(data.id || "");
      toast(t("toast.copied"));
    } else if (action === "goto") {
      setTab(data.tab);
      selectItem(data.id);
    } else if (action === "toggle-md-render") {
      const root = btn ? btn.closest(".file-panel") : null;
      if (root) {
        const r = root.querySelector(".file-panel-rendered");
        const s = root.querySelector(".file-panel-source");
        if (r && s) {
          const showSource = s.hidden;       // currently hidden = showing rendered
          s.hidden = !showSource;
          r.hidden = showSource;
        }
      }
    } else if (action === "toggle-details") {
      state.showDetails = !state.showDetails;
      localStorage.setItem("cdv-show-details", state.showDetails ? "1" : "0");
      // Toggle on the existing viewer rather than re-rendering — much cheaper for big convs.
      // The CSS reacts to aria-pressed, so just flipping the attribute updates everything.
      const v = document.querySelector(".viewer");
      if (v) v.classList.toggle("show-details", state.showDetails);
      document.querySelectorAll(".switch-control[data-action='toggle-details']").forEach(btn => {
        btn.setAttribute("aria-pressed", String(state.showDetails));
      });
    }
  }

  function slugify(s) {
    try {
      // Allow ASCII word chars, common CJK ranges, spaces, and hyphens.
      const cleaned = String(s || "untitled")
        .replace(/[^\w一-鿿぀-ヿ㐀-䶿 -]/g, "")
        .trim()
        .slice(0, 60)
        .replace(/\s+/g, "-");
      return cleaned || "untitled";
    } catch { return "untitled"; }
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime + ";charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }

  function conversationToMarkdown(conv) {
    const lines = [];
    lines.push(`# ${conv.name || "(untitled)"}`);
    lines.push("");
    lines.push(`*Created: ${formatDate(conv.created_at)} · Updated: ${formatDate(conv.updated_at)} · UUID: \`${conv.uuid || ""}\`*`);
    lines.push("");
    if ((conv.summary || "").trim()) {
      lines.push("## Summary");
      lines.push("");
      lines.push(conv.summary.trim());
      lines.push("");
    }
    lines.push("---");
    lines.push("");
    for (const m of conv.chat_messages || []) {
      const sender = (m.sender === "human") ? "**You**" : "**Claude**";
      lines.push(`### ${sender} · ${formatDate(m.created_at)}`);
      lines.push("");
      const blocks = m.content || [];
      let added = false;
      for (const b of blocks) {
        if (b.type === "text") { lines.push(b.text || ""); lines.push(""); added = true; }
        else if (b.type === "thinking") {
          lines.push(`> _Thinking:_`);
          lines.push("> ");
          (b.thinking || "").split("\n").forEach(l => lines.push("> " + l));
          lines.push(""); added = true;
        }
        else if (b.type === "tool_use" && b.name === "artifacts" && b.input) {
          const lang = artifactLanguage(b.input.type, b.input.language);
          lines.push(`**Artifact: ${b.input.title || b.input.id || "(artifact)"}**`);
          lines.push("");
          lines.push("```" + (lang || ""));
          lines.push(b.input.content || "");
          lines.push("```");
          lines.push(""); added = true;
        }
        else if (b.type === "tool_use" && b.name === "create_file" && b.input) {
          const lang = languageForPath(b.input.path || "");
          lines.push(`**File created: \`${b.input.path || ""}\`**`);
          if (b.input.description) lines.push(`*${b.input.description}*`);
          lines.push("");
          lines.push("```" + (lang || ""));
          lines.push(b.input.file_text || b.input.content || "");
          lines.push("```");
          lines.push(""); added = true;
        }
        else if (b.type === "tool_use" && b.name === "str_replace" && b.input) {
          const lang = languageForPath(b.input.path || "");
          lines.push(`**File edited: \`${b.input.path || ""}\`**`);
          if (b.input.description) lines.push(`*${b.input.description}*`);
          lines.push("");
          lines.push("```diff");
          (b.input.old_str || "").split("\n").forEach(l => lines.push("- " + l));
          (b.input.new_str || "").split("\n").forEach(l => lines.push("+ " + l));
          lines.push("```");
          lines.push(""); added = true;
        }
        else if (b.type === "tool_use" && isVisualizeWidget(b)) {
          lines.push(`**Visualization: ${b.input?.title || "(widget)"}**`);
          lines.push("");
          lines.push("```html");
          lines.push(b.input?.widget_code || "");
          lines.push("```");
          lines.push(""); added = true;
        }
        else if (b.type === "tool_use") {
          lines.push(`*Tool call: ${b.name || ""}*`);
          lines.push("```json");
          lines.push(JSON.stringify(b.input || {}, null, 2));
          lines.push("```");
          lines.push(""); added = true;
        }
        else if (b.type === "tool_result") {
          lines.push(`*Tool result: ${b.name || ""}${b.is_error ? " (error)" : ""}*`);
          (b.content || []).forEach(c => { if (c.type === "text" && c.text) { lines.push("> " + c.text.replace(/\n/g, "\n> ")); } });
          lines.push(""); added = true;
        }
      }
      if (!added && m.text) { lines.push(m.text); lines.push(""); }
      // Attachments
      for (const a of m.attachments || []) {
        lines.push(`> 📎 Attachment: ${a.file_name || ""} (${a.file_type || ""}${a.file_size ? ", " + formatBytes(a.file_size) : ""})`);
        if (a.extracted_content) {
          lines.push("");
          lines.push("```");
          lines.push(a.extracted_content);
          lines.push("```");
        }
        lines.push("");
      }
      for (const f of m.files || []) {
        lines.push(`> 📄 File reference: ${f.file_name || ""} (\`${f.file_uuid || ""}\`)`);
        lines.push("");
      }
      lines.push("---"); lines.push("");
    }
    return lines.join("\n");
  }

  // ----- App lifecycle -----------------------------------------------------
  function pickInitialSelection() {
    if (state.activeTab === "conversations" && state.conversations.length) {
      const sorted = state.conversations.slice().sort((a, b) => (b.updated_at || "").localeCompare(a.updated_at || ""));
      state.selectedId = sorted[0]?.uuid || null;
    } else if (state.activeTab === "projects" && state.projects.length) {
      state.selectedId = state.projects[0].uuid;
    } else if (state.activeTab === "design_chats" && state.design_chats.length) {
      state.selectedId = state.design_chats[0].uuid;
    } else if (state.activeTab === "memories") {
      state.selectedId = "global";
    } else if (state.activeTab === "account") {
      state.selectedId = "user";
    }
  }

  function showApp() {
    $("dropzone").hidden = true;
    $("app").hidden = false;
    updateTopbar();
    updateCounts();
    renderSidebar();
    renderContent();
  }

  function updateTopbar() {
    const u = state.user;
    $("user-badge").textContent = u ? (u.full_name || u.email_address || "") : "";
    $("stat-summary").textContent = t("stats.summary", { convs: state.conversations.length, projects: state.projects.length });
  }

  function updateCounts() {
    // Tabs no longer carry counts; the sidebar header carries them. No-op kept for symmetry.
  }

  function updateListMeta(visibleCount) {
    const el = $("list-meta");
    if (!el) return;
    const tab = state.activeTab;
    const totals = {
      conversations: state.conversations.length,
      projects: state.projects.length,
      design_chats: state.design_chats.length,
    };
    if (tab === "memories" || tab === "account") { el.textContent = ""; return; }
    const total = totals[tab] ?? 0;
    const baseKey = tab === "conversations" ? "list.conversations"
                  : tab === "projects" ? "list.projects" : "list.design";
    const fullText = t(total === 1 ? `${baseKey}.one` : `${baseKey}.many`, { n: total });
    if (visibleCount === total) {
      el.innerHTML = `<span>${escapeHtml(fullText)}</span>`;
    } else {
      const noun = t(total === 1 ? `${baseKey}.one` : `${baseKey}.many`, { n: total });
      // Strip the leading number from `noun` to get bare label, then format.
      // Simpler: just use a generic "X of Y" pattern.
      el.innerHTML = `<span>${escapeHtml(t("list.of", { visible: visibleCount, total, noun }))}</span>`;
    }
  }

  function setTab(tab) {
    state.activeTab = tab;
    state.selectedId = null;
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === tab));
    pickInitialSelection();
    renderSidebar();
    // Lighter views (memory, account) render synchronously — feel snappy already.
    if (tab === "memories" || tab === "account") {
      renderContent();
    } else {
      showSkeleton();
      yieldThenRender();
    }
  }

  function selectItem(id) {
    state.selectedId = id;
    // Instant visual feedback: flip the active class without rebuilding the whole sidebar.
    const list = $("sidebar-list");
    if (list) {
      list.querySelectorAll(".sb-item.active").forEach(el => el.classList.remove("active"));
      const target = list.querySelector(`.sb-item[data-id="${cssEscape(id)}"]`);
      if (target) target.classList.add("active");
    }
    showSkeleton();
    yieldThenRender();
  }

  // CSS.escape isn't on every browser, but our IDs are UUIDs so a minimal escape is safe.
  function cssEscape(s) {
    if (window.CSS && CSS.escape) return CSS.escape(s);
    return String(s).replace(/["\\]/g, "\\$&");
  }

  // Two requestAnimationFrames give the browser a chance to paint the skeleton
  // before we kick off the heavy markdown / KaTeX / iframe work.
  function yieldThenRender() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          renderContent();
        } catch (e) {
          console.error("Render failed", e);
        }
      });
    });
  }

  // ----- Skeleton placeholders --------------------------------------------
  function showSkeleton() {
    const root = $("content");
    if (!root) return;
    let body = "";
    if (state.activeTab === "conversations" || state.activeTab === "design_chats") {
      body = skeletonConversation();
    } else if (state.activeTab === "projects") {
      body = skeletonProject();
    } else {
      body = skeletonGeneric();
    }
    root.innerHTML = `<div class="viewer">${body}</div>`;
    root.scrollTop = 0;
  }

  function skeletonConversation() {
    return `
      <div class="viewer-header">
        <div class="sk sk-title"></div>
        <div class="sk-meta">
          <div class="sk sk-pill w1"></div>
          <div class="sk sk-pill w3"></div>
          <div class="sk sk-pill w2"></div>
          <div class="sk sk-pill w1"></div>
        </div>
        <div class="sk-actions">
          <div class="sk sk-btn"></div>
          <div class="sk sk-btn"></div>
          <div class="sk sk-btn"></div>
        </div>
      </div>
      <article class="sk-msg h">
        <div class="sk sk-role"></div>
        <div class="sk sk-line l1"></div>
        <div class="sk sk-line l3"></div>
      </article>
      <article class="sk-msg">
        <div class="sk sk-role"></div>
        <div class="sk sk-line l1"></div>
        <div class="sk sk-line l2"></div>
        <div class="sk sk-line l1"></div>
        <div class="sk sk-line l3"></div>
        <div class="sk sk-line l2"></div>
        <div class="sk sk-line l4"></div>
      </article>
      <article class="sk-msg h">
        <div class="sk sk-role"></div>
        <div class="sk sk-line l2"></div>
      </article>
    `;
  }

  function skeletonProject() {
    return `
      <div class="viewer-header">
        <div class="sk sk-title"></div>
        <div class="sk-meta">
          <div class="sk sk-pill w1"></div>
          <div class="sk sk-pill w2"></div>
          <div class="sk sk-pill w3"></div>
        </div>
      </div>
      <div class="sk sk-line l1"></div>
      <div class="sk sk-line l2"></div>
      <div class="sk sk-line l3"></div>
      <div class="sk sk-card"></div>
      <div class="sk sk-doc"></div>
      <div class="sk sk-doc"></div>
      <div class="sk sk-doc"></div>
    `;
  }

  function skeletonGeneric() {
    return `
      <div class="viewer-header">
        <div class="sk sk-title"></div>
        <div class="sk-meta">
          <div class="sk sk-pill w2"></div>
        </div>
      </div>
      <div class="sk sk-card"></div>
    `;
  }

  async function loadDataIntoState(data, sourceMeta) {
    state.user = data.user;
    state.conversations = data.conversations || [];
    state.projects = data.projects || [];
    state.memories = data.memories;
    state.design_chats = data.design_chats || [];
    state.sourceMeta = sourceMeta || null;
    state.activeTab = "conversations";
    pickInitialSelection();
    showApp();
  }

  async function loadFromZip(file) {
    try {
      const data = await parseZipFile(file);
      const sourceMeta = { fileName: file.name, fileSize: file.size, importedAt: new Date().toISOString() };
      try {
        await idb.put({ data, sourceMeta });
      } catch (e) {
        // Common reasons: quota exceeded, file:// in Chrome (IDB disabled), private mode.
        const reason = (e?.name === "QuotaExceededError" || /quota/i.test(e?.message || ""))
          ? t("toast.persist_quota")
          : t("toast.persist_unavailable");
        console.warn("Could not persist to IndexedDB:", e);
        toast(reason, 6000);
      }
      await loadDataIntoState(data, sourceMeta);
      setLoading(false);
    } catch (e) {
      console.error(e);
      setLoading(false);
      const msg = (e && e.message) ? e.message : String(e);
      alert(t("error.read_failed", { msg }));
    }
  }

  // Fetch the bundled demo zip and route it through the normal load path.
  // Picks the zip whose content is in the visitor's current language so an
  // English speaker doesn't drop in only to find Chinese conversations (and
  // vice versa). Triggered by dragging the demo card onto the dropzone (or,
  // on touch devices where dragging is awkward, by tapping it).
  async function loadDemoExport() {
    const lang = state.lang === "zh" ? "zh" : "en";
    const fname = `amber-demo-${lang}.zip`;
    try {
      setLoading(t("demo.loading"));
      const res = await fetch(fname, { cache: "force-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      const blob = await res.blob();
      const file = new File([blob], fname, { type: "application/zip" });
      await loadFromZip(file);
    } catch (e) {
      setLoading(false);
      console.error("Demo load failed:", e);
      alert(t("error.demo_failed", { msg: (e && e.message) || String(e) }));
    }
  }

  // ----- Theme -------------------------------------------------------------
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $("hljs-light").disabled = theme === "dark";
    $("hljs-dark").disabled = theme !== "dark";
    localStorage.setItem("cdv-theme", theme);
  }
  function loadTheme() {
    const saved = localStorage.getItem("cdv-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  // ----- Wire-up -----------------------------------------------------------
  function wire() {
    setupMarkdown();
    installDOMPurifyHooks();
    initLang();
    applyI18n();
    loadTheme();

    // Drop zone
    const dt = $("drop-target");
    const fi = $("file-input");
    dt.addEventListener("click", () => fi.click());
    fi.addEventListener("change", (e) => { if (e.target.files[0]) loadFromZip(e.target.files[0]); });

    ["dragenter", "dragover"].forEach(ev =>
      window.addEventListener(ev, (e) => { e.preventDefault(); dt.classList.add("dragging"); })
    );
    ["dragleave", "drop"].forEach(ev =>
      window.addEventListener(ev, (e) => { e.preventDefault(); dt.classList.remove("dragging"); })
    );
    window.addEventListener("drop", (e) => {
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (f) {
        loadFromZip(f);
        return;
      }
      // Internal demo-card drop: only load if the drop actually landed on
      // the dropzone, not just anywhere on the window. Otherwise the card
      // snaps back and nothing happens — the user has to commit to dropping
      // on the target.
      if (state._demoDrag && e.target && e.target.closest && e.target.closest("#drop-target")) {
        loadDemoExport();
      }
    });

    // Arrowhead reveal: SVG markers don't respect stroke-dashoffset, so the
    // marker would otherwise be drawn at the path's terminus from frame 0
    // (visible the entire time the line is being traced). We delay attaching
    // marker-end until the draw animation finishes, so the head appears at
    // the moment the pen tip arrives. Timing matches the CSS animation:
    // 0.6s delay + 1.5s duration = 2.1s. Reduced-motion users skip the wait.
    const arrowLine = document.querySelector(".demo-zip-arrow-line");
    if (arrowLine) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const reveal = () => arrowLine.setAttribute("marker-end", "url(#demo-arrow-head)");
      if (reduced) {
        reveal();
      } else {
        setTimeout(reveal, 2100);
      }
    }

    // Demo zip nudge: drag onto the dropzone to load a bundled sample
    // export. On wide viewports this is drag-only (so the affordance lives
    // up to its visual promise); on touch viewports — where dragging is
    // awkward — tapping the card loads the demo as a fallback.
    const demoCard = $("demo-zip-card");
    if (demoCard) {
      demoCard.addEventListener("dragstart", (e) => {
        state._demoDrag = true;
        demoCard.classList.add("dragging");
        document.body.classList.add("demo-dragging");
        if (e.dataTransfer) {
          try { e.dataTransfer.setData("text/x-amber-demo", "1"); } catch (_) {}
          e.dataTransfer.effectAllowed = "copy";
        }
      });
      demoCard.addEventListener("dragend", () => {
        state._demoDrag = false;
        demoCard.classList.remove("dragging");
        document.body.classList.remove("demo-dragging");
      });
      // Tap-to-load is the touch fallback. Detect via pointer-coarse, which
      // is true on phones and tablets but false on mouse-driven desktops.
      // Without this, clicking on desktop would bypass the drag affordance
      // (the whole point of the tilted card + arrow).
      const isTouch = window.matchMedia("(pointer: coarse), (hover: none)").matches;
      demoCard.addEventListener("click", (e) => {
        e.preventDefault();
        if (isTouch) {
          loadDemoExport();
        } else {
          // Desktop click: don't load — instead nudge the card so the user
          // notices the drag affordance. The CTA already says "Drag onto
          // the dropzone"; this gives that guidance a small physical echo.
          demoCard.classList.remove("nudge");
          // Re-trigger the animation by reading offsetWidth.
          // eslint-disable-next-line no-unused-expressions
          demoCard.offsetWidth;
          demoCard.classList.add("nudge");
        }
      });
    }

    // Tabs
    $("tabs").addEventListener("click", (e) => {
      const t = e.target.closest(".tab");
      if (!t) return;
      setTab(t.dataset.tab);
    });

    // Sidebar selection
    $("sidebar-list").addEventListener("click", (e) => {
      const item = e.target.closest(".sb-item");
      if (!item) return;
      selectItem(item.dataset.id);
    });

    // Sort
    $("sort-mode").addEventListener("change", (e) => {
      state.sortMode = e.target.value;
      renderSidebar();
    });

    // Search
    let searchTimer;
    $("global-search").addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.searchQuery = e.target.value;
        renderSidebar();
      }, 120);
    });

    // Keyboard shortcuts
    window.addEventListener("keydown", (e) => {
      const inField = e.target?.matches?.("input, textarea, select, [contenteditable=true]");
      if (e.key === "/" && !inField) {
        if ($("app").hidden) return;
        e.preventDefault();
        $("global-search")?.focus();
      } else if (e.key === "?" && !inField) {
        e.preventDefault();
        openHelp();
      } else if (e.key === "Escape") {
        const dlg = $("help-dialog");
        if (dlg && dlg.open) { dlg.close(); return; }
        if (document.activeElement === $("global-search")) {
          $("global-search").value = "";
          state.searchQuery = "";
          renderSidebar();
          $("global-search").blur();
        }
      }
    });

    // Help dialog
    $("help-btn")?.addEventListener("click", openHelp);
    $("help-close")?.addEventListener("click", () => $("help-dialog").close());
    $("help-clear-cache")?.addEventListener("click", async () => {
      if (!confirm(t("help.confirm_clear"))) return;
      await idb.clear();
      $("help-dialog").close();
      toast(t("toast.cleared"));
      checkLoadedHint();
    });
    // Click outside dialog content to close
    $("help-dialog")?.addEventListener("click", (e) => {
      if (e.target === $("help-dialog")) $("help-dialog").close();
    });

    // Topbar buttons
    $("back-to-drop").addEventListener("click", () => {
      $("dropzone").hidden = false;
      $("app").hidden = true;
      checkLoadedHint();
    });
    $("theme-toggle").addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
    // Welcome-screen mirror buttons (separate elements, same handlers)
    $("theme-toggle-welcome")?.addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
    $("lang-toggle")?.addEventListener("click", toggleLang);
    $("lang-toggle-welcome")?.addEventListener("click", toggleLang);

    // Loaded hint
    $("open-loaded").addEventListener("click", async () => {
      const stored = await idb.get();
      if (stored) {
        await loadDataIntoState(stored.data, stored.sourceMeta);
      }
    });
    $("clear-loaded").addEventListener("click", async () => {
      if (!confirm(t("help.confirm_forget"))) return;
      await idb.clear();
      checkLoadedHint();
      toast(t("toast.cleared"));
    });

    checkLoadedHint();
  }

  function decorateCodeBlocks(root) {
    if (!root) return;
    const COPY_SVG = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="2" width="9" height="11" rx="1.5" stroke="currentColor" stroke-width="1.4"/><path d="M10.5 4.5h-7A1.5 1.5 0 0 0 2 6v8a1.5 1.5 0 0 0 1.5 1.5H10A1.5 1.5 0 0 0 11.5 14" stroke="currentColor" stroke-width="1.4"/></svg>';
    const CHECK_SVG = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const blocks = root.querySelectorAll("pre > code");
    blocks.forEach((code) => {
      const pre = code.parentElement;
      if (!pre || pre.querySelector(".code-copy")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy";
      const copyLabel = t("code.copy");
      const copiedLabel = t("toast.copied_short");
      btn.innerHTML = COPY_SVG + `<span>${escapeHtml(copyLabel)}</span>`;
      btn.setAttribute("aria-label", copyLabel);
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        e.preventDefault();
        try {
          await navigator.clipboard.writeText(code.textContent || "");
          btn.classList.add("copied");
          btn.innerHTML = CHECK_SVG + `<span>${escapeHtml(copiedLabel)}</span>`;
          setTimeout(() => {
            btn.classList.remove("copied");
            btn.innerHTML = COPY_SVG + `<span>${escapeHtml(copyLabel)}</span>`;
          }, 1400);
        } catch {
          toast(t("toast.copy_blocked"));
        }
      });
      pre.appendChild(btn);
    });
  }

  function openHelp() {
    const dlg = $("help-dialog");
    if (!dlg) return;
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
  }

  async function checkLoadedHint() {
    try {
      const stored = await idb.get();
      $("loaded-hint").hidden = !stored;
    } catch {
      $("loaded-hint").hidden = true;
    }
  }

  // Boot
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
})();
