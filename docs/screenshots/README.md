# Screenshots

Drop screenshots here before publishing. The README references these filenames:

| File | What to capture |
|---|---|
| `welcome.png` | The drop-zone welcome screen (load `index.html` with no data cached, light mode). |
| `conversation.png` | A conversation in light mode showing the new switch + action group, a rendered code block or table, and the chevron file index at the top. |
| `widget.png` | A `visualize:show_widget` chart rendered live inside its iframe (a Chart.js example works best). |
| `math.png` | A conversation with a rendered LaTeX `$$...$$` display equation. |
| `file-index.png` | The "Files in this conversation" panel expanded, showing both downloadable scripts and `binary · not in export` rows. |
| `dark.png` | The same conversation as `conversation.png` but in dark mode. |

## How to capture

1. Run `python3 -m http.server 8765` from the repo root.
2. Open `http://localhost:8765/` in Chrome at 1280×800 or larger.
3. Drop your real export (or a sanitized one).
4. Use Chrome DevTools' device toolbar or the OS screenshot tool to capture each view at 2× resolution.
5. Crop to the relevant frame, save as PNG, name as above.

Recommended target size: 1280×800 px @ 2x = 2560×1600 source PNG, displayed at half size in the README.
