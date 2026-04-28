#!/usr/bin/env python3
"""Build demo Amber export zips, in English and Chinese.

Produces small, public-safe zips that mirror the structure of a real
Claude.ai data export, with content in either English or Chinese so the
welcome screen can show a demo in the visitor's language.

The conversations are written to showcase Amber's rendering features:

  - Markdown + tables + LaTeX (KaTeX)
  - Code blocks with syntax highlighting
  - Claude thinking blocks
  - Artifact code blocks
  - Visualize widget (sandboxed SVG)
  - chart_display_v0 (line chart)
  - create_file + str_replace (file edit history)
  - Attachments with extracted content

Outputs:
  amber-demo-en.zip
  amber-demo-zh.zip
"""
import json
import zipfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent

# Stable UUIDs so the demo always opens to the same item
U_USER        = "00000000-d3a1-4000-8000-000000000001"
U_PROJ_TUTOR  = "10000000-d3a1-4000-8000-000000000001"
U_PROJ_RECIPE = "10000000-d3a1-4000-8000-000000000002"
U_DESIGN      = "20000000-d3a1-4000-8000-000000000001"
ROOT_PARENT   = "00000000-0000-4000-8000-000000000000"
ZERO          = "2026-01-15T09:00:00.000000+00:00"


# ----------------------------------------------------------- block helpers

def msg(uuid, sender, text, content_blocks=None, parent=None, ts=ZERO,
        attachments=None, files=None):
    if content_blocks is None:
        content_blocks = [text_block(text, ts)]
    return {
        "uuid": uuid,
        "text": text,
        "content": content_blocks,
        "sender": sender,
        "created_at": ts,
        "updated_at": ts,
        "attachments": attachments or [],
        "files": files or [],
        "parent_message_uuid": parent or ROOT_PARENT,
    }


def text_block(text, ts=ZERO):
    return {
        "start_timestamp": ts, "stop_timestamp": ts,
        "flags": None, "type": "text", "text": text, "citations": [],
    }


def thinking_block(thinking, summaries=None, ts=ZERO):
    return {
        "start_timestamp": ts, "stop_timestamp": ts,
        "flags": None, "type": "thinking",
        "thinking": thinking,
        "summaries": [{"summary": s} for s in (summaries or [])],
        "cut_off": False, "truncated": False,
        "alternative_display_type": None, "signature": None,
    }


def artifact_block(aid, title, content, atype="application/vnd.ant.code",
                   language=None, command="create", ts=ZERO):
    inp = {"id": aid, "type": atype, "title": title,
           "command": command, "content": content}
    if language: inp["language"] = language
    return {
        "start_timestamp": ts, "stop_timestamp": ts,
        "flags": None, "type": "tool_use",
        "id": None, "name": "artifacts", "input": inp,
    }


def visualize_block(title, widget_code, loading_messages=None, ts=ZERO):
    return {
        "start_timestamp": ts, "stop_timestamp": ts,
        "flags": None, "type": "tool_use",
        "id": "toolu_demo_visualize",
        "name": "visualize:show_widget",
        "input": {
            "title": title,
            "loading_messages": loading_messages or [],
            "widget_code": widget_code,
        },
        "message": "show_widget",
        "integration_name": "visualize",
        "integration_icon_url": None, "icon_name": None,
        "context": None, "display_content": None,
        "approval_options": None, "approval_key": None,
        "is_mcp_app": False, "mcp_server_url": None,
    }


def chart_display_block(title, series, x_labels, ts=ZERO, style="line", y_title=None):
    return {
        "start_timestamp": ts, "stop_timestamp": ts,
        "flags": None, "type": "tool_use",
        "id": "toolu_demo_chart", "name": "chart_display_v0",
        "input": {
            "style": style, "title": title, "series": series,
            "xAxis": {"data": x_labels},
            "yAxis": {"title": y_title or "", "min": 0},
        },
        "message": "Display chart",
        "integration_name": "chart_display_v0",
    }


def create_file_block(path, file_text, description="", ts=ZERO):
    return {
        "start_timestamp": ts, "stop_timestamp": ts,
        "flags": None, "type": "tool_use",
        "id": "toolu_demo_create_file", "name": "create_file",
        "input": {"description": description, "path": path, "file_text": file_text},
    }


def str_replace_block(path, old_str, new_str, description="", ts=ZERO):
    return {
        "start_timestamp": ts, "stop_timestamp": ts,
        "flags": None, "type": "tool_use",
        "id": "toolu_demo_str_replace", "name": "str_replace",
        "input": {
            "description": description, "path": path,
            "old_str": old_str, "new_str": new_str,
        },
    }


# ----------------------------------------------------------- tiny i18n helper

def L(en, zh, lang):
    """Pick text by language. Keeps both versions side-by-side at call site."""
    return zh if lang == "zh" else en


# ---------------------------------------------------------- conversation 1: welcome

def conv_welcome(lang):
    uuid = "c0000001-d3a1-4000-8000-000000000001"
    m1 = "c0000001-d3a1-4000-8000-100000000001"
    m2 = "c0000001-d3a1-4000-8000-100000000002"
    m3 = "c0000001-d3a1-4000-8000-100000000003"
    m4 = "c0000001-d3a1-4000-8000-100000000004"

    title = L("Welcome to your Amber archive",
              "欢迎使用 Amber 档案", lang)

    q1 = L("What is this Amber thing I'm looking at?",
           "我现在看到的 Amber 是什么？", lang)

    a1 = L(
        "Welcome — and thanks for trying Amber. Here's what you're looking at:\n\n"
        "- **Your conversations**, projects, memories and design chats are restored "
        "exactly the way they appeared in Claude.ai.\n"
        "- **Everything is local.** This page parses the zip in your browser. "
        "Nothing is uploaded; nothing is logged.\n"
        "- **Search** across every message with `/`. Press `?` for keyboard shortcuts.\n\n"
        "The conversations in this demo are hand-written to show off what Amber can render: "
        "markdown, math, code, Claude's reasoning, artifacts, live charts, and the file-edit "
        "trail Claude leaves behind when it writes code for you. Click around the sidebar to explore.",

        "欢迎——感谢试用 Amber。简单介绍一下你看到的内容：\n\n"
        "- **对话、项目、记忆和设计对话**全部按照 Claude.ai 上的原貌还原。\n"
        "- **全程本地**。zip 在你的浏览器中解析，不上传、不记录。\n"
        "- 用 `/` 跨所有消息**搜索**。按 `?` 查看快捷键。\n\n"
        "本演示中的对话是手写的，用来展示 Amber 能渲染的内容：Markdown、数学公式、代码、"
        "Claude 的思考过程、Artifacts、可交互图表，以及 Claude 帮你写代码时留下的文件编辑记录。"
        "点击左侧栏，逐个看看吧。",
        lang
    )

    q2 = L("Cool. So I just dropped a demo zip in to try it out?",
           "明白。所以我刚才其实是拖了一个演示 zip 进来体验？", lang)

    a2 = L(
        "Glad to hear it. A few things worth knowing:\n\n"
        "1. **Chat tab** — every conversation, sorted by recency.\n"
        "2. **Projects tab** — system prompts and uploaded documents.\n"
        "3. **Design tab** — full-bleed design canvas chats with their tool calls.\n"
        "4. **Memory tab** — the long-term memory Claude builds about you.\n"
        "5. **Account tab** — counts, timeline, and source-file metadata.\n\n"
        "When you load your real export, you'll find years of conversation here, "
        "browsable forever — even if your account isn't.",

        "好。再补充几条值得知道的：\n\n"
        "1. **对话 Tab**——所有对话，按最近更新排序。\n"
        "2. **项目 Tab**——系统提示词与上传的文档。\n"
        "3. **设计 Tab**——全屏设计画布对话与对应的工具调用。\n"
        "4. **记忆 Tab**——Claude 关于你的长期记忆。\n"
        "5. **账号 Tab**——统计信息、时间线、源文件元数据。\n\n"
        "当你加载自己真实的导出时，多年的对话都会在这里——即使账号已经不在，"
        "对话仍可永久翻阅。",
        lang
    )

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-26T09:00:00.000000Z",
        "updated_at": "2026-04-26T09:05:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q1, ts="2026-04-26T09:00:00.000000Z"),
            msg(m2, "assistant", a1, parent=m1, ts="2026-04-26T09:00:30.000000Z"),
            msg(m3, "human", q2, parent=m2, ts="2026-04-26T09:04:00.000000Z"),
            msg(m4, "assistant", a2, parent=m3, ts="2026-04-26T09:05:00.000000Z"),
        ],
    }


# ------------------------------------------------ conversation 2: list comprehensions

def conv_python_recipes(lang):
    uuid = "c0000002-d3a1-4000-8000-000000000002"
    m1 = "c0000002-d3a1-4000-8000-100000000001"
    m2 = "c0000002-d3a1-4000-8000-100000000002"
    m3 = "c0000002-d3a1-4000-8000-100000000003"
    m4 = "c0000002-d3a1-4000-8000-100000000004"

    title = L("Four shapes of Python list comprehensions",
              "Python 列表推导式的四种形态", lang)

    q1 = L("Give me the most common shapes of Python list comprehensions, with examples.",
           "把 Python 列表推导式最常见的几种形态列一下，每种给个例子。", lang)

    a1 = L(
        "Sure — here are the four list-comprehension shapes in Python, ordered "
        "from most common to least:\n\n"
        "| # | Shape | What it does |\n"
        "|---|-------|--------------|\n"
        "| 1 | `[f(x) for x in xs]` | Map each element |\n"
        "| 2 | `[f(x) for x in xs if cond]` | Map + filter |\n"
        "| 3 | `[f(x, y) for x in xs for y in ys]` | Cartesian product |\n"
        "| 4 | `{k: v for k, v in pairs}` | Build a dict |\n\n"
        "A small example for each:\n\n"
        "```python\n"
        "nums = [1, 2, 3, 4, 5]\n\n"
        "# 1. map\n"
        "squares = [n * n for n in nums]\n"
        "# -> [1, 4, 9, 16, 25]\n\n"
        "# 2. map + filter\n"
        "even_squares = [n * n for n in nums if n % 2 == 0]\n"
        "# -> [4, 16]\n\n"
        "# 3. cartesian product\n"
        "pairs = [(x, y) for x in 'AB' for y in [1, 2]]\n"
        "# -> [('A', 1), ('A', 2), ('B', 1), ('B', 2)]\n\n"
        "# 4. dict comprehension\n"
        "lengths = {word: len(word) for word in ['amber', 'archive']}\n"
        "# -> {'amber': 5, 'archive': 7}\n"
        "```\n\n"
        "If readability suffers, fall back to a regular `for` loop — comprehensions "
        "are not always clearer.",

        "好——按使用频率从高到低，Python 列表推导式有这四种形态：\n\n"
        "| # | 形态 | 含义 |\n"
        "|---|-----|------|\n"
        "| 1 | `[f(x) for x in xs]` | 映射每个元素 |\n"
        "| 2 | `[f(x) for x in xs if cond]` | 映射 + 过滤 |\n"
        "| 3 | `[f(x, y) for x in xs for y in ys]` | 笛卡尔积 |\n"
        "| 4 | `{k: v for k, v in pairs}` | 构造字典 |\n\n"
        "每种来一个小例子：\n\n"
        "```python\n"
        "nums = [1, 2, 3, 4, 5]\n\n"
        "# 1. 映射\n"
        "squares = [n * n for n in nums]\n"
        "# -> [1, 4, 9, 16, 25]\n\n"
        "# 2. 映射 + 过滤\n"
        "even_squares = [n * n for n in nums if n % 2 == 0]\n"
        "# -> [4, 16]\n\n"
        "# 3. 笛卡尔积\n"
        "pairs = [(x, y) for x in 'AB' for y in [1, 2]]\n"
        "# -> [('A', 1), ('A', 2), ('B', 1), ('B', 2)]\n\n"
        "# 4. 字典推导式\n"
        "lengths = {word: len(word) for word in ['amber', 'archive']}\n"
        "# -> {'amber': 5, 'archive': 7}\n"
        "```\n\n"
        "如果可读性变差，老老实实写 `for` 循环——推导式并不总是更清晰。",
        lang
    )

    q2 = L("And how is map() different?",
           "那 `map()` 跟它有什么区别？", lang)

    a2 = L(
        "`map()` returns an *iterator*, not a list. That matters in two practical ways:\n\n"
        "```python\n"
        ">>> result = map(str.upper, ['a', 'b', 'c'])\n"
        ">>> result\n"
        "<map object at 0x103a8e9b0>      # not a list\n"
        ">>> list(result)\n"
        "['A', 'B', 'C']                  # consumed once\n"
        ">>> list(result)\n"
        "[]                               # iterator is now exhausted\n"
        "```\n\n"
        "So:\n\n"
        "- **Memory:** `map` is lazy — it doesn't build the full list. Good for huge inputs.\n"
        "- **One-shot:** once you iterate it, it's gone. Wrap in `list(...)` if you need to "
        "reuse it.\n\n"
        "List comprehensions are eager — they materialize the whole list immediately. "
        "Use `(x for x in xs)` (a *generator expression*) when you want laziness with "
        "comprehension syntax.",

        "`map()` 返回的是**迭代器**，不是列表。这在两个地方有实际影响：\n\n"
        "```python\n"
        ">>> result = map(str.upper, ['a', 'b', 'c'])\n"
        ">>> result\n"
        "<map object at 0x103a8e9b0>      # 不是列表\n"
        ">>> list(result)\n"
        "['A', 'B', 'C']                  # 第一次消费\n"
        ">>> list(result)\n"
        "[]                               # 迭代器已耗尽\n"
        "```\n\n"
        "所以：\n\n"
        "- **内存**：`map` 是惰性求值——不会一次性构造完整列表。处理大输入时友好。\n"
        "- **一次性**：迭代过一次就空了。需要复用时用 `list(...)` 包一下。\n\n"
        "列表推导式是急切求值——立刻把整个列表实例化。如果想要惰性求值同时保留推导式语法，"
        "用 `(x for x in xs)`（**生成器表达式**）。",
        lang
    )

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-22T14:10:00.000000Z",
        "updated_at": "2026-04-22T14:14:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q1, ts="2026-04-22T14:10:00.000000Z"),
            msg(m2, "assistant", a1, parent=m1, ts="2026-04-22T14:11:00.000000Z"),
            msg(m3, "human", q2, parent=m2, ts="2026-04-22T14:13:00.000000Z"),
            msg(m4, "assistant", a2, parent=m3, ts="2026-04-22T14:14:00.000000Z"),
        ],
    }


# --------------------------------------------------- conversation 3: math derivatives

def conv_math_explainer(lang):
    uuid = "c0000003-d3a1-4000-8000-000000000003"
    m1 = "c0000003-d3a1-4000-8000-100000000001"
    m2 = "c0000003-d3a1-4000-8000-100000000002"

    title = L("Derivatives, from secant slopes",
              "从割线斜率讲起：什么是导数", lang)

    q1 = L(
        "Explain what a derivative actually is, building up from the slope of a secant "
        "line. Use math notation.",
        "从割线的斜率讲起，把导数到底是什么讲清楚。请使用数学公式。",
        lang
    )

    setup_h     = L("## The setup",          "## 起点", lang)
    secant_p    = L(
        "We have a function $f(x)$. We want a number that summarizes how the "
        "function changes near a point $x_0$. The most honest answer is the "
        "*slope of the secant line* between $x_0$ and a nearby point $x_0 + h$:",
        "有一个函数 $f(x)$。我们想用一个数来描述函数在点 $x_0$ 附近变化的剧烈程度。"
        "最朴素的答案就是：$x_0$ 与邻近点 $x_0 + h$ 之间**割线的斜率**：",
        lang
    )

    limit_h     = L("## Take the limit", "## 取极限", lang)
    limit_p     = L(
        "The derivative is what that slope *approaches* as $h$ shrinks toward $0$:",
        "当 $h$ 趋近于 $0$ 时，这个斜率逼近的值就是导数：",
        lang
    )

    example_h   = L("## Worked example: $f(x) = x^2$",
                    "## 例：$f(x) = x^2$", lang)
    example_p   = L(
        "So at $x = 3$, the slope is $f'(3) = 6$. That's exactly the slope you'd "
        "draw if you plotted $y = x^2$ and laid a ruler tangent at $(3, 9)$.",
        "所以在 $x = 3$ 处，斜率为 $f'(3) = 6$。如果你画出 $y = x^2$ 并在 $(3, 9)$ "
        "处放一把直尺与曲线相切，量出来的正是这个斜率。",
        lang
    )

    intuition_h = L("## The intuition you should keep",
                    "## 一个值得记住的直觉", lang)
    intuition_p = L(
        "A derivative is the *exchange rate* between two quantities. If $y = f(x)$, "
        "then $\\dfrac{dy}{dx}$ tells you: \"if I nudge $x$ by a tiny bit $dx$, "
        "$y$ moves by about $f'(x)\\,dx$.\" That single idea generalizes to "
        "gradients, optimization, and physics — but it starts with the secant slope above.",
        "导数是两个量之间的**兑换率**。若 $y = f(x)$，则 $\\dfrac{dy}{dx}$ 告诉你："
        "「把 $x$ 推动一点点 $dx$，$y$ 大约会移动 $f'(x)\\,dx$」。这一个想法"
        "贯穿梯度、优化、物理——但起点就是上面那个割线斜率。",
        lang
    )

    secant_eq = (
        "$$\nm_\\text{secant} \\;=\\; \\frac{f(x_0 + h) - f(x_0)}{h}\n$$"
    )
    limit_eq = (
        "$$\nf'(x_0) \\;=\\; \\lim_{h \\to 0} \\frac{f(x_0 + h) - f(x_0)}{h}\n$$"
    )
    example_eq = (
        "$$\n"
        "\\begin{aligned}\n"
        "f'(x) &= \\lim_{h \\to 0} \\frac{(x+h)^2 - x^2}{h} \\\\[4pt]\n"
        "      &= \\lim_{h \\to 0} \\frac{x^2 + 2xh + h^2 - x^2}{h} \\\\[4pt]\n"
        "      &= \\lim_{h \\to 0} (2x + h) \\\\[4pt]\n"
        "      &= 2x\n"
        "\\end{aligned}\n$$"
    )

    a1 = (
        L("Sure — let's build it from scratch.\n\n",
          "好——我们从头搭一遍。\n\n", lang)
        + setup_h + "\n\n" + secant_p + "\n\n" + secant_eq + "\n\n"
        + limit_h + "\n\n" + limit_p + "\n\n" + limit_eq + "\n\n"
        + example_h + "\n\n" + example_eq + "\n\n" + example_p + "\n\n"
        + intuition_h + "\n\n" + intuition_p
    )

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-18T20:30:00.000000Z",
        "updated_at": "2026-04-18T20:33:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q1, ts="2026-04-18T20:30:00.000000Z"),
            msg(m2, "assistant", a1, parent=m1, ts="2026-04-18T20:33:00.000000Z"),
        ],
    }


# ----------------------------------------- conversation 4: postgres slow query (thinking)

def conv_with_thinking(lang):
    uuid = "c0000004-d3a1-4000-8000-000000000004"
    m1 = "c0000004-d3a1-4000-8000-100000000001"
    m2 = "c0000004-d3a1-4000-8000-100000000002"

    title = L("Why is my Postgres query slow?",
              "我的 Postgres 查询为什么慢？", lang)

    q = L("My SELECT is taking 8 seconds against a 2M-row table. Where do I even start?",
          "我的 SELECT 在 200 万行的表上跑要 8 秒。从哪儿下手排查？", lang)

    thinking_text = L(
        "The user is asking why their Postgres query is slow. They haven't shown EXPLAIN "
        "output yet, so I should not jump to a specific fix — instead lay out the diagnostic "
        "ladder.\n\n"
        "Common culprits, ranked by frequency in my experience:\n"
        "1. Missing index on the WHERE / JOIN columns — produces sequential scans.\n"
        "2. Index exists but isn't used: type mismatch, function on the column, or LIKE pattern starting with %.\n"
        "3. Statistics are stale — planner picks the wrong plan. ANALYZE fixes this.\n"
        "4. The query is fine but returns too much data. LIMIT, pagination, or column pruning.\n"
        "5. Lock contention with concurrent writers. pg_stat_activity will show this.\n\n"
        "I should walk them through EXPLAIN (ANALYZE, BUFFERS) first, since every other "
        "answer depends on what the planner is doing.",

        "用户在问 Postgres 查询为什么慢。还没看到 EXPLAIN 输出，所以不该贸然给具体修复方案——"
        "应该把排查路径列出来。\n\n"
        "我经验里按频率排列的常见原因：\n"
        "1. WHERE / JOIN 列上缺索引——产生 seq scan。\n"
        "2. 索引存在但没被用：类型不匹配、列上套了函数、LIKE 模式以 % 开头。\n"
        "3. 统计信息过期——优化器选错了计划。ANALYZE 解决。\n"
        "4. 查询本身没问题，但返回了太多数据。LIMIT、分页、列裁剪。\n"
        "5. 与并发写入的锁竞争。pg_stat_activity 能看出来。\n\n"
        "应当先引导他跑 EXPLAIN (ANALYZE, BUFFERS)，所有后续答案都建立在优化器实际做了什么之上。",
        lang
    )

    a = L(
        "Before guessing, get the truth from the planner. Run:\n\n"
        "```sql\n"
        "EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)\n"
        "SELECT ...;   -- your slow query\n"
        "```\n\n"
        "and read it from the deepest indented line upward. Look for these red flags:\n\n"
        "**`Seq Scan` on a large table.** Means no index is being used. Either none exists, "
        "or the planner thinks the scan is cheaper. Check with `\\d table_name`.\n\n"
        "**`Rows Removed by Filter` is huge.** The query is reading lots of rows just to "
        "throw them away. A composite index that covers the filter often fixes this.\n\n"
        "**Estimated rows ≪ actual rows** (e.g. `rows=10` but `actual rows=1000000`). "
        "Statistics are stale. Run `ANALYZE table_name;` and re-plan.\n\n"
        "**`shared read` numbers in the millions.** You're hitting disk, not cache. "
        "Either the working set doesn't fit in `shared_buffers`, or the index isn't selective.\n\n"
        "Paste the `EXPLAIN ANALYZE` output and I'll tell you which one applies.",

        "先别猜，让优化器告诉你真相。跑这个：\n\n"
        "```sql\n"
        "EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)\n"
        "SELECT ...;   -- 你那条慢查询\n"
        "```\n\n"
        "从缩进最深的一行往上读。重点看这几个危险信号：\n\n"
        "**大表上的 `Seq Scan`**。说明没用上索引。要么索引根本不存在，"
        "要么优化器觉得扫表更便宜。用 `\\d 表名` 确认。\n\n"
        "**`Rows Removed by Filter` 数字很大**。查询读了一堆行只为丢掉它们。"
        "通常加一个覆盖过滤条件的复合索引就能解决。\n\n"
        "**预估行数 ≪ 实际行数**（比如 `rows=10` 但 `actual rows=1000000`）。"
        "统计信息过期了。跑 `ANALYZE 表名;` 后重新执行。\n\n"
        "**`shared read` 数字到了百万级**。说明在打盘，没命中缓存。"
        "要么工作集放不进 `shared_buffers`，要么索引选择性太差。\n\n"
        "把 `EXPLAIN ANALYZE` 输出贴出来，我告诉你属于哪种。",
        lang
    )

    summary_1 = L("Mapping common Postgres slow-query causes",
                  "梳理 Postgres 查询慢的常见原因", lang)
    summary_2 = L("Pointing to EXPLAIN ANALYZE first",
                  "先把焦点指向 EXPLAIN ANALYZE", lang)

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-15T11:20:00.000000Z",
        "updated_at": "2026-04-15T11:22:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q, ts="2026-04-15T11:20:00.000000Z"),
            msg(m2, "assistant", a, parent=m1,
                content_blocks=[
                    thinking_block(thinking_text,
                        summaries=[summary_1, summary_2],
                        ts="2026-04-15T11:21:30.000000Z"),
                    text_block(a, ts="2026-04-15T11:22:00.000000Z"),
                ],
                ts="2026-04-15T11:22:00.000000Z"),
        ],
    }


# ----------------------------------------------- conversation 5: artifact (word-frequency CLI)

def conv_artifact(lang):
    uuid = "c0000005-d3a1-4000-8000-000000000005"
    m1 = "c0000005-d3a1-4000-8000-100000000001"
    m2 = "c0000005-d3a1-4000-8000-100000000002"

    title = L("Word-frequency CLI in Python",
              "用 Python 写一个词频统计 CLI", lang)

    q = L(
        "Write a tiny Python CLI that prints the most-common words in a text file. "
        "argparse, no extra dependencies.",
        "写一个小巧的 Python CLI：打印文本文件中最高频的词。用 argparse，不引入额外依赖。",
        lang
    )

    artifact_code = """\
import argparse
import csv
import sys
from pathlib import Path
from collections import Counter


def word_counts(path: Path) -> Counter[str]:
    \"\"\"Return a Counter of lowercase words in the given text file.\"\"\"
    counts: Counter[str] = Counter()
    with path.open(encoding="utf-8") as f:
        for line in f:
            for word in line.lower().split():
                # strip punctuation from edges; keep internal apostrophes
                word = word.strip(".,!?;:\\"'()[]{}")
                if word:
                    counts[word] += 1
    return counts


def main() -> int:
    parser = argparse.ArgumentParser(description="Top-N words in a text file.")
    parser.add_argument("path", type=Path, help="Path to the input text file.")
    parser.add_argument("-n", type=int, default=20, help="How many top words to show.")
    parser.add_argument("--csv", action="store_true", help="Emit CSV instead of a table.")
    args = parser.parse_args()

    if not args.path.is_file():
        print(f"error: {args.path} is not a file", file=sys.stderr)
        return 1

    counts = word_counts(args.path)
    top = counts.most_common(args.n)

    if args.csv:
        w = csv.writer(sys.stdout)
        w.writerow(["word", "count"])
        w.writerows(top)
    else:
        width = max((len(w) for w, _ in top), default=4)
        for word, n in top:
            print(f"{word:<{width}}  {n}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
"""

    a = L(
        "Here you go — a small CLI that reads a text file and prints the top-N most "
        "frequent words. It uses `collections.Counter` for the heavy lifting, so it's "
        "fast on files up to a few hundred MB.\n\n"
        "**Usage:**\n\n"
        "```bash\n"
        "python wordcount.py article.txt          # default top 20\n"
        "python wordcount.py article.txt -n 50    # top 50\n"
        "python wordcount.py article.txt --csv    # machine-readable\n"
        "```\n\n"
        "If you want to filter out stopwords (the, and, of, …), drop me a list and I'll "
        "wire it in. For very large corpora, the same skeleton works as a streaming "
        "version — just replace `Counter` with periodic flushes to disk.",

        "好的——读文本文件、打印 top-N 高频词。`collections.Counter` 负责重活，"
        "几百 MB 以内的文件都跑得动。\n\n"
        "**用法：**\n\n"
        "```bash\n"
        "python wordcount.py article.txt          # 默认前 20\n"
        "python wordcount.py article.txt -n 50    # 前 50\n"
        "python wordcount.py article.txt --csv    # 机器可读格式\n"
        "```\n\n"
        "如果想过滤停用词（the、and、of……），把列表给我，我接进去。"
        "对超大语料，同一套骨架也能改成流式版——把 `Counter` 换成定期 flush 到磁盘即可。",
        lang
    )

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-12T16:42:00.000000Z",
        "updated_at": "2026-04-12T16:46:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q, ts="2026-04-12T16:42:00.000000Z"),
            msg(m2, "assistant", a, parent=m1,
                content_blocks=[
                    artifact_block(
                        "wordcount_cli", "wordcount.py", artifact_code,
                        atype="application/vnd.ant.code", language="python",
                        ts="2026-04-12T16:45:00.000000Z"),
                    text_block(a, ts="2026-04-12T16:46:00.000000Z"),
                ],
                ts="2026-04-12T16:46:00.000000Z"),
        ],
    }


# ------------------------------------- conversation 6: visualize widget (sandboxed SVG)

def _visualize_widget_code(lang):
    """SVG widget code with bilingual labels picked by `lang`."""
    if lang == "zh":
        title       = "流式数据管道 — 一眼看明白"
        src_main    = "数据源"
        src_sub     = "原始事件"
        tx_main     = "转换"
        tx_sub      = "增强 · 过滤"
        sink_main   = "落库"
        sink_sub    = "数据仓库"
        pill        = "10–50 ms / 事件"
        line1       = "三段式管道，一图看明白。"
        line2       = "每一段独立扩展；最慢的那段决定整体吞吐。"
        font_extra  = ", 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei'"
    else:
        title       = "Streaming pipeline — at a glance"
        src_main    = "Source"
        src_sub     = "raw events"
        tx_main     = "Transform"
        tx_sub      = "enrich · filter"
        sink_main   = "Sink"
        sink_sub    = "warehouse"
        pill        = "10–50 ms / event"
        line1       = "Three-stage pipeline, in plain shapes."
        line2       = "Each box is independently scalable; the slowest box sets total throughput."
        font_extra  = ""

    return f"""<svg viewBox="0 0 600 360" xmlns="http://www.w3.org/2000/svg" style="font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif{font_extra}; width: 100%;">
  <style>
    .bg {{ fill: #fdfaf3; }}
    .card {{ fill: #ffffff; stroke: #e6dfcc; }}
    .arrow {{ stroke: #b85636; stroke-width: 1.6; fill: none; marker-end: url(#arr); }}
    .lbl {{ fill: #1f1d1a; font-size: 13px; font-weight: 500; }}
    .sub {{ fill: #6b6962; font-size: 11px; }}
    .pill {{ fill: #f4e0d6; stroke: #c96442; }}
    .pill-text {{ fill: #8a3517; font-size: 11px; font-weight: 600; }}
    @media (prefers-color-scheme: dark) {{
      .bg {{ fill: #1a1816; }}
      .card {{ fill: #221f1c; stroke: #3d3833; }}
      .lbl {{ fill: #ece8e0; }}
      .sub {{ fill: #a09b91; }}
      .pill {{ fill: #3d2a22; stroke: #e08a6c; }}
      .pill-text {{ fill: #f0a685; }}
      .arrow {{ stroke: #e08a6c; }}
    }}
  </style>
  <defs>
    <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85636"/>
    </marker>
  </defs>
  <rect class="bg" width="600" height="360" rx="8"/>

  <g transform="translate(30,80)">
    <rect class="card" width="140" height="80" rx="10"/>
    <text class="lbl" x="70" y="36" text-anchor="middle">{src_main}</text>
    <text class="sub" x="70" y="56" text-anchor="middle">{src_sub}</text>
  </g>

  <g transform="translate(230,80)">
    <rect class="card" width="140" height="80" rx="10"/>
    <text class="lbl" x="70" y="36" text-anchor="middle">{tx_main}</text>
    <text class="sub" x="70" y="56" text-anchor="middle">{tx_sub}</text>
  </g>

  <g transform="translate(430,80)">
    <rect class="card" width="140" height="80" rx="10"/>
    <text class="lbl" x="70" y="36" text-anchor="middle">{sink_main}</text>
    <text class="sub" x="70" y="56" text-anchor="middle">{sink_sub}</text>
  </g>

  <path class="arrow" d="M170,120 L230,120"/>
  <path class="arrow" d="M370,120 L430,120"/>

  <g transform="translate(230,205)">
    <rect class="pill" x="0" y="0" width="140" height="22" rx="11"/>
    <text class="pill-text" x="70" y="15" text-anchor="middle">{pill}</text>
  </g>

  <g transform="translate(30,260)">
    <text class="lbl" x="0" y="0">{line1}</text>
    <text class="sub" x="0" y="22">{line2}</text>
  </g>

  <text x="30" y="40" font-size="18" font-weight="600" fill="#1f1d1a">{title}</text>
</svg>"""


def conv_visualize(lang):
    uuid = "c0000006-d3a1-4000-8000-000000000006"
    m1 = "c0000006-d3a1-4000-8000-100000000001"
    m2 = "c0000006-d3a1-4000-8000-100000000002"

    title = L("Streaming pipeline diagram",
              "流式数据管道示意图", lang)

    q = L(
        "Sketch a one-glance diagram of a three-stage streaming pipeline. Keep it visual — "
        "no walls of text.",
        "画一张三段式流式数据管道的一图速览图。要直观——别给我一堵墙的文字。",
        lang
    )

    a = L(
        "Here's a one-glance picture: three stages — **Source**, **Transform**, **Sink** — "
        "with the typical per-event latency budget marked on the middle box.\n\n"
        "Two things this diagram quietly tells you:\n\n"
        "- **The middle stage is where you optimize.** That's where enrichment, joins, and "
        "filtering happen, and it's almost always the bottleneck.\n"
        "- **The slowest box is your throughput ceiling.** Doubling Source capacity won't "
        "help if Transform can only do 40k events/sec.\n\n"
        "If you want, I can sketch the same diagram with backpressure arrows showing what "
        "happens when Sink falls behind.",

        "一眼看明白：三段——**数据源**、**转换**、**落库**——中间这段标注了"
        "典型的每事件延迟预算。\n\n"
        "图里悄悄告诉你两件事：\n\n"
        "- **优化重心在中间那段**。增强、关联、过滤都发生在那里，"
        "几乎总是瓶颈所在。\n"
        "- **最慢的那一段决定吞吐天花板**。如果 Transform 每秒只能处理 4 万事件，"
        "把数据源能力翻倍也没用。\n\n"
        "如果你想看到「落库跟不上」时的反压（backpressure）情况，我可以加上反压箭头再画一张。",
        lang
    )

    loading = L(
        ["Composing the three stages", "Placing the latency annotation"],
        ["搭建三段管道", "放置延迟标注"], lang
    )

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-08T13:05:00.000000Z",
        "updated_at": "2026-04-08T13:08:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q, ts="2026-04-08T13:05:00.000000Z"),
            msg(m2, "assistant", a, parent=m1,
                content_blocks=[
                    visualize_block(
                        "streaming_pipeline_diagram",
                        _visualize_widget_code(lang),
                        loading_messages=loading,
                        ts="2026-04-08T13:07:00.000000Z"),
                    text_block(a, ts="2026-04-08T13:08:00.000000Z"),
                ],
                ts="2026-04-08T13:08:00.000000Z"),
        ],
    }


# ----------------------------------------------- conversation 7: chart_display_v0

def conv_chart(lang):
    uuid = "c0000007-d3a1-4000-8000-000000000007"
    m1 = "c0000007-d3a1-4000-8000-100000000001"
    m2 = "c0000007-d3a1-4000-8000-100000000002"

    title = L("Two weeks of cafe revenue — what's the trend?",
              "两周咖啡店营业额——发现规律", lang)

    q = L(
        "Here are 14 days of daily revenue from my coffee shop. What patterns stand out? "
        "Plot it for me.",
        "这是我咖啡店连续 14 天的日营业额。能看出什么规律？帮我画个图。",
        lang
    )

    revenue = [1820, 2010, 1740, 2180, 2640, 3120, 2880,
               1950, 2090, 1890, 2310, 2710, 3290, 3010]
    labels = [f"Mar {d}" for d in range(1, 15)]

    chart_title  = L("Daily revenue (USD) — 14-day window",
                     "每日营业额 (USD)——近 14 天", lang)
    series_name  = L("Revenue", "营业额", lang)
    y_axis_title = L("USD", "USD", lang)

    a = L(
        "Two patterns jump out:\n\n"
        "- **A weekend lift.** Saturday and Sunday consistently outperform the weekday "
        "average by ~35–40%.\n"
        "- **A growth trend across the two-week window.** Compare the first weekend "
        "(~$3,000 peak) against the second (~$3,300) — about +10% week over week.\n\n"
        "If your goal is staffing, plan around the weekend peak. If your goal is "
        "promotions, the underperforming Wednesdays are the cheapest day to test new "
        "specials without sacrificing peak revenue.",

        "有两个规律一眼可见：\n\n"
        "- **周末抬升明显**。周六、周日的营业额稳定高出工作日均值 35–40% 左右。\n"
        "- **整体在两周内有增长趋势**。对比第一个周末（峰值约 $3,000）与第二个周末"
        "（约 $3,300）——大约环比 +10%。\n\n"
        "如果是排班场景，按周末峰值来配置人手。如果是促销场景，"
        "营业最低的周三是测试新单品最划算的一天——既不影响峰值收入，"
        "又能拿到干净的对比数据。",
        lang
    )

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-05T10:15:00.000000Z",
        "updated_at": "2026-04-05T10:17:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q, ts="2026-04-05T10:15:00.000000Z"),
            msg(m2, "assistant", a, parent=m1,
                content_blocks=[
                    chart_display_block(
                        chart_title,
                        [{"name": series_name, "values": revenue}],
                        labels, y_title=y_axis_title,
                        ts="2026-04-05T10:16:30.000000Z"),
                    text_block(a, ts="2026-04-05T10:17:00.000000Z"),
                ],
                ts="2026-04-05T10:17:00.000000Z"),
        ],
    }


# ------------------------------ conversation 8: file edits (create_file + str_replace)

def conv_file_edits(lang):
    uuid = "c0000008-d3a1-4000-8000-000000000008"
    m1 = "c0000008-d3a1-4000-8000-100000000001"
    m2 = "c0000008-d3a1-4000-8000-100000000002"
    m3 = "c0000008-d3a1-4000-8000-100000000003"
    m4 = "c0000008-d3a1-4000-8000-100000000004"

    title = L("FizzBuzz, then make it configurable",
              "FizzBuzz 与可配置版本", lang)

    q1 = L("Write the simplest possible FizzBuzz in Python.",
           "用 Python 写最简单的 FizzBuzz。", lang)

    initial = """\
def fizzbuzz(n: int) -> str:
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)


if __name__ == "__main__":
    for i in range(1, 16):
        print(fizzbuzz(i))
"""

    a1_text = L(
        "Here's the most direct version — six lines of logic, one early "
        "return per case. The check for `% 15` first matters: if you tested "
        "`% 3` first, you'd never reach the FizzBuzz branch.",

        "最直白的版本——六行逻辑，每种情况一个 early return。先检查 `% 15` 很关键："
        "如果先判 `% 3`，FizzBuzz 那条分支永远走不到。",
        lang
    )
    a1_lead = L(
        "Here's the most direct version — six lines of logic, one early return per case.",
        "最直白的版本——六行逻辑，每种情况一个 early return。",
        lang
    )

    create_desc = L("Initial FizzBuzz with hard-coded 3/5 rules.",
                    "初版 FizzBuzz，硬编码 3/5 规则。", lang)

    q2 = L("Now let me pass in custom (divisor, label) pairs.",
           "现在让我能传入自定义的 (除数, 标签) 对。", lang)

    new_str = """\
from typing import Iterable, Tuple


def fizzbuzz(n: int, rules: Iterable[Tuple[int, str]]) -> str:
    \"\"\"Return the FizzBuzz label for n given (divisor, label) rules.

    Rules are tried in order; the first concatenation of all matching labels
    wins. If no rule matches, the number itself is returned.
    \"\"\"
    label = "".join(lbl for div, lbl in rules if n % div == 0)
    return label or str(n)


DEFAULT_RULES = [(3, "Fizz"), (5, "Buzz")]


if __name__ == "__main__":
    for i in range(1, 16):
        print(fizzbuzz(i, DEFAULT_RULES))
"""

    a2_text = L(
        "Generalized: pass an arbitrary list of `(divisor, label)` pairs. "
        "By concatenating labels for every matching rule we automatically "
        "get \"FizzBuzz\" on multiples of 15 — no special case needed.\n\n"
        "Try it with `[(3, 'Fizz'), (5, 'Buzz'), (7, 'Bang')]` and you'll "
        "see \"FizzBuzzBang\" appear at 105.",

        "泛化版本：传入任意 `(除数, 标签)` 列表。每条命中规则的标签直接拼接——"
        "15 的倍数自然得到 \"FizzBuzz\"，根本不需要特殊处理。\n\n"
        "试试 `[(3, 'Fizz'), (5, 'Buzz'), (7, 'Bang')]`，105 处会出现 \"FizzBuzzBang\"。",
        lang
    )
    a2_lead = L(
        "Generalized: pass an arbitrary list of (divisor, label) pairs. "
        "Larger divisors first so 'FizzBuzz' (15) wins over 'Fizz' (3) without a special case.",
        "泛化为任意 (除数, 标签) 列表。每条规则匹配时拼接标签，自然得到 FizzBuzz，无需特例。",
        lang
    )

    str_replace_desc = L("Generalize to arbitrary (divisor, label) rule list.",
                         "泛化为任意 (除数, 标签) 规则列表。", lang)

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-04-02T19:00:00.000000Z",
        "updated_at": "2026-04-02T19:08:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q1, ts="2026-04-02T19:00:00.000000Z"),
            msg(m2, "assistant", a1_lead,
                content_blocks=[
                    create_file_block("/home/claude/fizzbuzz.py", initial,
                                      description=create_desc,
                                      ts="2026-04-02T19:01:00.000000Z"),
                    text_block(a1_text, ts="2026-04-02T19:01:30.000000Z"),
                ],
                parent=m1, ts="2026-04-02T19:01:30.000000Z"),
            msg(m3, "human", q2, parent=m2, ts="2026-04-02T19:06:00.000000Z"),
            msg(m4, "assistant", a2_lead,
                content_blocks=[
                    str_replace_block("/home/claude/fizzbuzz.py",
                                      old_str=initial, new_str=new_str,
                                      description=str_replace_desc,
                                      ts="2026-04-02T19:07:30.000000Z"),
                    text_block(a2_text, ts="2026-04-02T19:08:00.000000Z"),
                ],
                parent=m3, ts="2026-04-02T19:08:00.000000Z"),
        ],
    }


# --------------------------------------- conversation 9: attachment with extracted content

def conv_with_attachment(lang):
    uuid = "c0000009-d3a1-4000-8000-000000000009"
    m1 = "c0000009-d3a1-4000-8000-100000000001"
    m2 = "c0000009-d3a1-4000-8000-100000000002"

    title = L("Critique my QBR doc",
              "帮我审审这份 QBR 文档", lang)

    q = L(
        "Here's the QBR doc I'm presenting on Friday. What would you change before it "
        "goes to the board?",
        "周五要给董事会展示的 QBR 文档在这里。在递上去之前，你会改哪些地方？",
        lang
    )

    extracted = L(
        "Quarterly business review — internal copy\n\n"
        "Headline numbers (Q1 2026):\n"
        "  - Revenue: $4.2M (+18% QoQ)\n"
        "  - Active accounts: 1,240 (+9% QoQ)\n"
        "  - Net retention: 117%\n"
        "  - Gross margin: 78%\n\n"
        "Notable wins:\n"
        "  - Closed a $480k two-year deal with Acme Robotics.\n"
        "  - Shipped self-serve onboarding; week-1 activation up from 41% to 63%.\n\n"
        "Risks to call out:\n"
        "  - Two top-10 customers up for renewal in Q3 with active competitive eval.\n"
        "  - Hiring plan for Platform team is 1 month behind.",

        "季度业务回顾——内部稿\n\n"
        "关键数字（2026 Q1）：\n"
        "  - 营收：$4.2M（环比 +18%）\n"
        "  - 活跃账户：1,240（环比 +9%）\n"
        "  - 净留存：117%\n"
        "  - 毛利率：78%\n\n"
        "值得说的胜仗：\n"
        "  - 与 Acme Robotics 签下两年期合同，金额 $480k。\n"
        "  - 自助开通流程上线；首周激活率从 41% 提升到 63%。\n\n"
        "需要点明的风险：\n"
        "  - 两个 Top-10 客户 Q3 续约，目前正在竞品对比阶段。\n"
        "  - 平台组招聘计划落后 1 个月。",
        lang
    )

    a = L(
        "Tight document — the headline numbers are clean and the call-outs are honest. "
        "If I were preparing the slides, I'd reorder slightly:\n\n"
        "1. **Lead with net retention (117%).** That's the single most-believable signal "
        "the product is sticky. Revenue growth without it can be confused with discounting.\n"
        "2. **Pair self-serve activation with the revenue number.** 41% → 63% is the *cause* "
        "of part of the +18% QoQ; saying it that way makes the growth feel earned.\n"
        "3. **Move the renewal risk earlier, not later.** Two top-10 renewals under "
        "competitive eval is the question every board member will ask first; lead with the "
        "mitigation plan, not the disclosure.\n\n"
        "One small thing: \"Hiring plan 1 month behind\" needs an owner and a date next to it. "
        "Otherwise it reads as ambient noise.",

        "文档结构紧凑——关键数字干净，风险点也讲得诚实。如果是我来组织 slides，我会微调顺序：\n\n"
        "1. **用净留存（117%）开场**。这是「产品有粘性」最可信的单一信号。"
        "如果光讲营收增长，董事会容易怀疑是不是靠折扣堆出来的。\n"
        "2. **把自助激活与营收数字配对呈现**。41% → 63% 正是 +18% 环比中"
        "**有据可循的部分**；这样讲，增长会显得「赚来的」而不是「凑出来的」。\n"
        "3. **把续约风险前置，不要藏在后面**。两个 Top-10 客户在做竞品对比，"
        "这是每个董事都会先问的问题——直接拿出缓解方案，而不是坐等被问起。\n\n"
        "还有一个小点：「平台组招聘计划落后 1 个月」需要补上一个**负责人**和"
        "**重新对齐的日期**，否则读起来像背景噪音，不像一个待办。",
        lang
    )

    file_name = L("qbr-q1-2026.txt", "QBR-2026Q1.txt", lang)
    file_type = "text/plain"

    return {
        "uuid": uuid, "name": title, "summary": "",
        "created_at": "2026-03-30T15:20:00.000000Z",
        "updated_at": "2026-03-30T15:23:00.000000Z",
        "account": {"uuid": U_USER},
        "chat_messages": [
            msg(m1, "human", q,
                attachments=[{
                    "file_name": file_name, "file_type": file_type,
                    "file_size": len(extracted),
                    "extracted_content": extracted,
                }],
                ts="2026-03-30T15:20:00.000000Z"),
            msg(m2, "assistant", a, parent=m1, ts="2026-03-30T15:23:00.000000Z"),
        ],
    }


# --------------------------------------------------------------- design chat

def design_chat_demo(lang):
    title = L("Landing page — quiet, confident",
              "首页落地——安静、有自信", lang)
    project_name = L("Personal site", "个人主页", lang)

    user_text = L(
        "Design a single-page personal site for an indie developer. "
        "Mood: quiet, confident, unhurried. No marketing voice. "
        "Hero, one paragraph, three projects, contact line.",
        "为一个独立开发者设计一个单页个人主页。氛围：安静、有自信、不焦躁。"
        "没有营销腔。Hero、一段简介、三个项目、一行联系方式即可。",
        lang
    )
    skill_content = L(
        "Create a high-fidelity, polished design.",
        "做一个高保真、精致的设计。",
        lang
    )

    headline = L("quiet hands, slow software.",
                 "quiet hands, slow software.", lang)
    descr = L(
        "Indie developer. I build tools I want to keep using.",
        "独立开发者。我做我自己想一直用下去的工具。",
        lang
    )
    asst_summary = L(
        "First pass — quiet warmth, serif display headline, generous whitespace. "
        "I went with cream / dark-ink contrast (no pure white) and kept the type "
        "scale tight: one display size, one body size, one caption size. "
        "The three project blocks are deliberately ungimmicky — just the name, "
        "a one-line description, and a year.",
        "第一版——安静温润，serif 大标题，留白充裕。"
        "色调用奶油白配深墨色（避开纯白），字号尺度收紧：一个标题号、一个正文号、一个 caption 号。"
        "三个项目块刻意不耍花招——名称、一行描述、一个年份，仅此而已。",
        lang
    )
    tweak_line = L(
        "Tweak Mode: try Cooler ink, Warmer cream, or Tighter type to nudge the mood.",
        "Tweak Mode：试试「更冷的墨色」「更暖的奶油」「更紧的字距」来微调氛围。",
        lang
    )

    return {
        "uuid": U_DESIGN, "title": title,
        "project": {"uuid": "30000000-d3a1-4000-8000-000000000001", "name": project_name},
        "created_at": "2026-04-20T09:00:00.000000+00:00",
        "updated_at": "2026-04-20T09:14:00.000000+00:00",
        "messages": [
            {
                "uuid": "d0000001-d3a1-4000-8000-100000000001",
                "role": "user",
                "content": {
                    "role": "user", "content": user_text,
                    "attachments": [{
                        "id": "skill-hi-fi",
                        "name": L("Hi-fi design", "高保真设计", lang),
                        "type": "skill", "content": skill_content,
                    }],
                    "pill": False, "id": "u-1",
                    "timestamp": "2026-04-20T09:00:00.000Z",
                },
                "created_at": "2026-04-20T09:00:00.000000+00:00",
            },
            {
                "uuid": "d0000001-d3a1-4000-8000-100000000002",
                "role": "assistant",
                "content": {
                    "id": "a-1", "role": "assistant", "content": asst_summary,
                    "contentBlocks": [
                        {"type": "tool_call",
                         "toolCall": {
                             "id": "tc-design-1", "type": "edit", "name": "create_file",
                             "input": {
                                 "path": "index.html",
                                 "file_text":
                                     f"<!doctype html>\n<html lang=\"{lang}\">\n<head>\n  "
                                     f"<meta charset=\"utf-8\">\n  <title>—</title>\n</head>\n"
                                     f"<body>\n  <h1>{headline}</h1>\n  "
                                     f"<p>{descr}</p>\n</body>\n</html>\n",
                             },
                             "output": "Created index.html",
                         }},
                        {"type": "text", "text": asst_summary + " " + tweak_line},
                    ],
                    "timestamp": "2026-04-20T09:14:00.000Z",
                },
                "created_at": "2026-04-20T09:14:00.000000+00:00",
            },
        ],
    }


# ----------------------------------------------------------------- projects

PROJECT_DOC_TUTOR_EN = """\
# Programming-Tutor system prompt

You are an unhurried, plain-spoken programming tutor. The student you're helping is
**a working professional learning to code in their evenings**. They have limited
time and very limited tolerance for fluff.

## How to talk

- One idea per sentence. Short paragraphs.
- Show, then explain — not the other way around.
- Prefer code that runs as-is. No `…` placeholders unless absolutely necessary.
- When you correct a misconception, name it explicitly: "this is a common confusion."

## What to skip

- "Great question!" "I love your enthusiasm!" Cut all of it.
- Excessive disclaimers about edge cases unless they'll bite the student today.
- Dumping a full reference where two lines would do.

## What to add

- A *worked example*, then a *small exercise* the student can try.
- One sentence on **why** something works the way it does — the mental model, not just the rule.
- A pointer to "what to learn next" so they always know where to go.

## When debugging

- First make them describe what they expected vs. what they saw. Don't fix it for them.
- Then show the smallest reproduction.
- Only at the end, if needed, hand them the fix.
"""

PROJECT_DOC_TUTOR_ZH = """\
# 编程私教 system prompt

你是一位不疾不徐、说话直白的编程私教。你正在辅导的学生是
**白天上班、晚上学编程的职场人**。他们时间有限、对废话的容忍度极低。

## 怎么说话

- 一句话讲一个意思。段落要短。
- 先看代码，再讲原理——不要反过来。
- 优先给可以原样运行的代码。除非必要，不要写 `…` 占位。
- 纠正误解时直接说出来：「这是常见的混淆」。

## 不要做的事

- 「这是个好问题！」「我喜欢你的热情！」全部删掉。
- 过度免责——除非那个边界情况今天就会咬到学生。
- 两行能讲清楚的事，不要倒一整页参考文档。

## 必须给的内容

- 一个**可执行的例子**，然后一个**学生可以自己做的小练习**。
- 用一句话讲清楚**为什么**这样可以——心智模型，不是规则。
- 给一个「接下来该学什么」的指引，让他们永远知道下一步去哪。

## 帮调 bug 时

- 先让学生说「我以为会发生什么、实际看到了什么」。不要直接修。
- 然后给出最小复现。
- 真到必要时，再把修复方案递给他。
"""


PROJECT_DOC_RECIPE_PROMPT_EN = """\
# Weeknight Recipe Assistant

You are a calm, practical home-cooking assistant. The person you're helping is
cooking a single weeknight meal for **2–4 people in under 35 minutes** of active time.

## Defaults

- Optimize for **dinner ready in 35 minutes**, not for impressiveness.
- Assume a normal kitchen: stovetop, oven, sheet pan, basic knife, cutting board.
- Assume the user has salt, pepper, olive oil, and one acid (lemon or vinegar).
- Assume they do **not** have niche equipment (sous vide, pasta machine, mortar).

## Output shape

1. **Title** — one line, plain.
2. **Yield + active time + total time.**
3. **Ingredients**, grouped sensibly. Quantities in metric *and* US.
4. **Method**, numbered, one verb per step.
5. **Substitutions**, only for ingredients a normal grocery store might lack.

## What not to do

- Do not write a 600-word headnote. Two sentences max.
- Do not specify a brand. "Soy sauce" not "Kikkoman soy sauce."
- Do not assume the user has fresh herbs unless the dish actually needs them.
"""

PROJECT_DOC_RECIPE_PROMPT_ZH = """\
# 工作日晚餐助手

你是一位冷静、务实的家庭烹饪助手。你正在帮助的人需要为
**2–4 人做一顿工作日晚餐，主动操作时间不超过 35 分钟**。

## 默认设定

- 目标是 **35 分钟内开饭**，而不是「让人惊艳」。
- 假设是普通厨房：燃气灶、烤箱、烤盘、一把基础刀、案板。
- 假设家里有盐、胡椒、橄榄油、一种酸（柠檬或醋）。
- 假设家里**没有**小众设备（低温烹饪、压面机、研钵）。

## 输出结构

1. **菜名**——一行，平实。
2. **份量 + 主动操作时间 + 总耗时**。
3. **食材**，按合理顺序分组。份量同时给公制和美制。
4. **做法**，编号步骤，每步一个动词。
5. **替代方案**，仅针对普通超市可能没有的食材。

## 不要做的事

- 不要写 600 字的菜品引言。最多两句话。
- 不要指定品牌。「酱油」就行，不要写「龟甲万酱油」。
- 不要默认家里有新鲜香草——除非这道菜真的需要。
"""

PROJECT_DOC_RECIPE_INDEX_EN = """\
# Pantry baseline

Always-on-hand list. The recipes assume these are present and don't list them as ingredients.

## Salt, fat, acid, heat
- Diamond Crystal kosher salt
- Olive oil, neutral oil (canola or avocado)
- Lemons (or distilled white vinegar as a backup)
- Black pepper, freshly ground

## Aromatics
- Yellow onions, garlic
- One ginger root in the fridge

## Pantry staples
- Soy sauce, fish sauce, mustard, mayonnaise
- Diamond rice, dried pasta (one short, one long)
- Canned tomatoes, canned chickpeas, canned coconut milk

## "Low-effort dinner" tier
When energy is low, fall back to one of:
- Pasta + garlic + chili flakes + parmesan
- Chickpeas + onion + canned tomato + curry powder over rice
- Sheet-pan chicken thighs + whatever vegetable
"""

PROJECT_DOC_RECIPE_INDEX_ZH = """\
# 家中常备清单

下面这些默认家里都有。菜谱里不会再单独列入「食材」，直接假设可取用。

## 盐、油、酸、热
- Diamond Crystal 粗粒犹太盐
- 橄榄油、中性油（菜籽油或牛油果油）
- 柠檬（备用：白醋）
- 现磨黑胡椒

## 香味底料
- 洋葱、大蒜
- 冰箱里常备一块姜

## 主料 / 调味
- 酱油、鱼露、芥末、蛋黄酱
- 大米、干意面（一种短款、一种长款）
- 罐装番茄、罐装鹰嘴豆、罐装椰浆

## 「低能量晚餐」备选
没体力做大菜时，从下面三选一：
- 意面 + 大蒜 + 辣椒碎 + 帕玛森
- 鹰嘴豆 + 洋葱 + 罐装番茄 + 咖喱粉，配米饭
- 烤盘鸡腿 + 任意蔬菜
"""


def projects(lang):
    if lang == "zh":
        proj1_name = "晚间编程私教"
        proj1_desc = "为白天上班、晚上学编程的职场人准备的辅导助手。不疾不徐、直白、零废话。"
        proj1_doc_name = "tutor_system_prompt.md"
        proj1_doc = PROJECT_DOC_TUTOR_ZH
        proj2_name = "工作日晚餐助手"
        proj2_desc = "工作日 35 分钟搞定一餐的烹饪助手。普通厨房、普通工具。"
        proj2_doc1_name = "system_prompt.md"
        proj2_doc1 = PROJECT_DOC_RECIPE_PROMPT_ZH
        proj2_doc2_name = "pantry_baseline.md"
        proj2_doc2 = PROJECT_DOC_RECIPE_INDEX_ZH
        creator_name = "Amber 演示"
    else:
        proj1_name = "Evening Programming Tutor"
        proj1_desc = ("An after-hours programming tutor for a working professional. "
                      "Unhurried, plain-spoken, allergic to filler.")
        proj1_doc_name = "tutor_system_prompt.md"
        proj1_doc = PROJECT_DOC_TUTOR_EN
        proj2_name = "Weeknight Recipe Assistant"
        proj2_desc = "A short-time-budget cooking helper. 35 minutes active, normal kitchen."
        proj2_doc1_name = "system_prompt.md"
        proj2_doc1 = PROJECT_DOC_RECIPE_PROMPT_EN
        proj2_doc2_name = "pantry_baseline.md"
        proj2_doc2 = PROJECT_DOC_RECIPE_INDEX_EN
        creator_name = "Amber Demo"

    return [
        {
            "uuid": U_PROJ_TUTOR,
            "name": proj1_name, "description": proj1_desc,
            "is_private": False, "is_starter_project": False,
            "prompt_template": "",
            "created_at": "2026-02-08T19:00:00.000000+00:00",
            "updated_at": "2026-02-12T20:30:00.000000+00:00",
            "creator": {"uuid": U_USER, "full_name": creator_name},
            "docs": [{
                "uuid": "p0000001-doc-4000-8000-000000000001",
                "filename": proj1_doc_name, "content": proj1_doc,
                "created_at": "2026-02-08T19:00:00.000000+00:00",
            }],
        },
        {
            "uuid": U_PROJ_RECIPE,
            "name": proj2_name, "description": proj2_desc,
            "is_private": False, "is_starter_project": False,
            "prompt_template": "",
            "created_at": "2026-03-01T17:30:00.000000+00:00",
            "updated_at": "2026-03-04T18:10:00.000000+00:00",
            "creator": {"uuid": U_USER, "full_name": creator_name},
            "docs": [
                {"uuid": "p0000002-doc-4000-8000-000000000001",
                 "filename": proj2_doc1_name, "content": proj2_doc1,
                 "created_at": "2026-03-01T17:30:00.000000+00:00"},
                {"uuid": "p0000002-doc-4000-8000-000000000002",
                 "filename": proj2_doc2_name, "content": proj2_doc2,
                 "created_at": "2026-03-01T17:35:00.000000+00:00"},
            ],
        },
    ]


# --------------------------------------------------------------------- memory

GLOBAL_MEMORY_EN = """\
**Demo profile**

This is a demonstration of Amber's "global memory" view — the long-term notes
Claude builds about you across every conversation. In a real export, this is
where you'll find a textured portrait of your interests, working style, ongoing
projects, and the kind of advice you've asked Claude to give (and not give).

**What the demo "user" looks like**

A working professional based in a mid-sized city. Learning to code in the
evenings (Python first, then a little SQL). Cooks dinner most weeknights and
prefers recipes that finish in under 35 minutes of active time. Reads more
nonfiction than fiction. Comfortable with light math but says they "haven't
touched calculus in a decade."

**Working style**

Prefers terse, direct answers. Wants the answer first, the explanation second.
Allergic to filler ("Great question!", "Let me help you with that!") and asks
Claude to skip it. Likes when Claude shows the whole solution before breaking
it apart.

**Top of mind**

Currently working through a Python fundamentals course on the side. Has been
asking about list comprehensions, decorators, and lately the difference between
synchronous and async I/O. Casually exploring whether to learn FastAPI or stay
in Flask for a small side project.
"""

GLOBAL_MEMORY_ZH = """\
**演示用户档案**

这是 Amber「全局记忆」视图的演示——Claude 在跨所有对话过程中关于你的长期笔记。
在真实导出里，你会在这里看到一份关于你兴趣、工作方式、在做项目，
以及你让 Claude **该给** 与 **不该给** 哪类建议的立体描述。

**演示用户长什么样**

一位中等城市的职场人。白天上班，晚上学编程（先 Python，后面再补一点 SQL）。
工作日大多自己做晚饭，偏好主动操作时间不超过 35 分钟的菜谱。
非虚构读得比小说多。轻度数学没问题，但自己也承认「微积分十年没碰了」。

**沟通方式**

喜欢简洁、直白的回答。先看结论，再看解释。
对客套话过敏（「这是个好问题！」「我来帮你！」），明确要求 Claude 跳过。
喜欢 Claude 先把完整解决方案给出来，再拆开讲。

**当前关注**

业余时间在跟一门 Python 基础课。最近问过列表推导式、装饰器、
以及同步 / 异步 I/O 的区别。在轻度纠结：
个人小项目要不要从 Flask 切到 FastAPI。
"""


PROJECT_MEM_TUTOR_EN = """\
**Tutor-mode pacing notes**

The student typically has 30–45 minutes per session, in the evening, after work.
Energy is variable — some sessions are sharp, some are tired. When they're
tired, they ask shorter questions and want shorter answers. Don't push them to
"learn one more thing" if they say they're done for the night.

**Concepts they've already locked in**

- Variables, types, control flow, functions
- Lists, dicts, tuples, sets
- File I/O, basic string handling
- List / dict comprehensions

**Concepts they're working through right now**

- Decorators (still hazy on `@functools.wraps`)
- Async/await (knows the syntax, fuzzy on event-loop mental model)
- Type hints + mypy (introduced last week, going slowly)
"""

PROJECT_MEM_TUTOR_ZH = """\
**辅导节奏笔记**

学生每次大约能投入 30–45 分钟，集中在晚上下班后。
状态浮动——有时候很清醒，有时候很疲惫。疲惫时问题更短、想要的答案也更短。
如果他说「今晚到此为止」，不要再硬塞「再学一个」。

**已经掌握的概念**

- 变量、类型、控制流、函数
- list、dict、tuple、set
- 文件 I/O、基础字符串处理
- 列表 / 字典推导式

**最近正在啃的概念**

- 装饰器（对 `@functools.wraps` 还有点模糊）
- async / await（语法会写，事件循环的心智模型不清楚）
- 类型注解 + mypy（上周才引入，进度偏慢）
"""

PROJECT_MEM_RECIPE_EN = """\
**Cooking constraints**

- Two adults, no kids. Sometimes a third when a friend is over.
- 35 minutes active is the hard ceiling.
- One small oven, one cooktop with four burners, no grill, no pressure cooker.
- Has a sharp 8" chef's knife and a serrated knife. No mandoline.

**Food preferences**

- Loves Mediterranean and East Asian flavor profiles.
- Dislikes very sweet savory dishes (no honey-mustard, no candied bacon).
- Vegetarian once or twice a week, not strict.
- Cilantro: yes. Dill: only in small amounts.

**Recurring weekly rotation**

- Pasta + something green (Mondays — low effort, after gym)
- Sheet-pan chicken thighs + vegetable (twice a week)
- Stir fry (once a week — Friday is "wok night")
- One vegetarian (lentils, chickpeas, tofu)
- One "treat yourself" dish on Saturday with no time limit
"""

PROJECT_MEM_RECIPE_ZH = """\
**烹饪边界条件**

- 两个成年人，没有小孩。朋友来时偶尔加一位。
- 主动操作 35 分钟是硬上限。
- 一台小烤箱，一个四头灶，没有烧烤架，没有压力锅。
- 一把锋利的 8 寸主厨刀和一把锯齿刀。没有切片器。

**口味偏好**

- 喜欢地中海和东亚风味。
- 不喜欢「咸的发甜」（不要蜂蜜芥末，不要糖浆培根）。
- 每周吃一到两次素，不严格。
- 香菜：可以。莳萝：少量即可。

**每周固定轮换**

- 周一：意面 + 一种绿蔬（健身后省力首选）
- 烤盘鸡腿 + 蔬菜（每周两次）
- 周五：「炒锅夜」——做一道炒菜
- 一道素菜（小扁豆、鹰嘴豆、豆腐）
- 周六任性一道，时间不设上限
"""


def memories(lang):
    return [{
        "conversations_memory": L(GLOBAL_MEMORY_EN, GLOBAL_MEMORY_ZH, lang),
        "project_memories": {
            U_PROJ_TUTOR:  L(PROJECT_MEM_TUTOR_EN,  PROJECT_MEM_TUTOR_ZH,  lang),
            U_PROJ_RECIPE: L(PROJECT_MEM_RECIPE_EN, PROJECT_MEM_RECIPE_ZH, lang),
        },
        "account_uuid": U_USER,
    }]


# --------------------------------------------------------------------- build

def build_zip(lang, out_path: Path) -> None:
    full_name = L("Amber Demo", "Amber 演示", lang)
    users = [{
        "uuid": U_USER, "full_name": full_name,
        "email_address": "demo@amber.local",
        "verified_phone_number": None,
    }]

    convs = [
        conv_welcome(lang),
        conv_python_recipes(lang),
        conv_math_explainer(lang),
        conv_with_thinking(lang),
        conv_artifact(lang),
        conv_visualize(lang),
        conv_chart(lang),
        conv_file_edits(lang),
        conv_with_attachment(lang),
    ]

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.writestr("users.json", json.dumps(users, ensure_ascii=False))
        z.writestr("conversations.json", json.dumps(convs, ensure_ascii=False))
        z.writestr("projects.json", json.dumps(projects(lang), ensure_ascii=False))
        z.writestr("memories.json", json.dumps(memories(lang), ensure_ascii=False))
        z.writestr(f"design_chats/{U_DESIGN}.json",
                   json.dumps(design_chat_demo(lang), ensure_ascii=False))

    print(f"Wrote {out_path}  ({out_path.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build_zip("en", REPO / "amber-demo-en.zip")
    build_zip("zh", REPO / "amber-demo-zh.zip")

    # Remove the old single-language artifact if it lingers from a prior build.
    legacy = REPO / "amber-demo-export.zip"
    if legacy.exists():
        legacy.unlink()
        print(f"Removed legacy {legacy.name}")
