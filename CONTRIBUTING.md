# Contributing to Amber

Thanks for considering a contribution! Amber is a tiny, single-purpose tool — the goal is to keep it small, fast, and dependency-light. Please read this short guide before opening a PR.

## Project shape

```
amber/
├── index.html        # The whole app shell — one file
├── app.js            # All logic
├── styles.css        # All styles
├── vendor/           # Vendored dependencies (no npm, no build step)
├── README.md
├── LICENSE
└── docs/             # Screenshots and design notes
```

There is no build step, no `package.json`, no toolchain. Everything is plain HTML/CSS/ES2020 JavaScript loaded directly in the browser. **Please don't add a build step**, a framework, or a transpiler unless we agree on it first — that defeats the deploy story.

## Running locally

```bash
git clone https://github.com/<your-fork>/amber.git
cd amber
python3 -m http.server 8765
# Visit http://localhost:8765
```

You'll need a Claude data export (.zip) to test against. Get one at **claude.ai → Settings → Privacy → Export Data**.

## Testing your change

There's no automated test suite (yet). The expected manual checks for any UI change:

1. Drop your real export and click through:
   - Several conversations of varying size (try the largest one for perf)
   - A conversation with `tool_use` artifacts
   - A conversation with `visualize:show_widget` (charts re-rendering inline)
   - A conversation with LaTeX math
   - A conversation that has files Claude wrote (`create_file`)
2. Toggle "Show details" — both states should be clean
3. Switch Light ↔ Dark
4. Reload the page — IndexedDB cache should restore your data
5. Resize to a narrow window — sidebar should collapse gracefully
6. Open DevTools — there should be **no console errors or warnings** in the user flow

## What kinds of contributions are welcome

**Yes, please:**
- Better rendering for tool calls or content types we don't handle yet (check the `_renderContentBlock` switch in `app.js`)
- Performance fixes for large conversations (>500 messages)
- Accessibility improvements (keyboard nav, ARIA, focus management)
- Bug fixes with a clear repro
- Light copy improvements in the UI
- Translations of the user-facing strings (i18n)
- Better empty states / error messages

**Please discuss first (open an issue):**
- New top-level features
- Adding any external dependency
- Changes that affect deploy story (build step, server requirement, etc.)

**Probably out of scope:**
- A backend / server component
- Editing or modifying the export
- Multi-user / sharing features (defeats the privacy model)

## Code style

- Plain JavaScript, no transpilation. Modern features are fine (optional chaining, nullish coalescing, top-level await is **not** OK because we're not using modules).
- Wrap risky code in try/catch — one bad message should not break the whole conversation render.
- Comments explain *why*, not *what*. Don't comment on what well-named identifiers already say.
- All user content is rendered through `safeMd()` (which goes through DOMPurify) or `escapeHtml()`. Don't introduce raw `innerHTML` of untrusted content.
- For new tool renderers, decide whether they're "deliverables" (visible by default) or "details" (hidden under the toggle). See `countHiddenBlocks()` in `app.js`.

## Privacy invariants — please don't break these

- After the page loads, the viewer makes **no outbound network requests** other than same-origin fetches for bundled assets the user explicitly opts into (currently: `amber-demo-*.zip` when the demo card is dragged onto the dropzone). The user's actual export is never sent anywhere.
- All user-supplied content (zip contents, message text, file_text) must be sanitized before reaching the DOM.
- Visualize widgets render in `<iframe sandbox="allow-scripts">` — no `allow-same-origin`.
- IndexedDB stores parsed data only — never raw zip bytes.

## Submitting

1. Fork, branch from `main`, commit with clear messages.
2. Open a PR against `main` with screenshots of any visual change.
3. Briefly describe the testing you did (which conversations / browsers).

Thanks!
