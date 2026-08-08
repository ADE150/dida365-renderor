# obsidian-dida365-renderor

Render [TickTick](https://ticktick.com) (滴答清单) Markdown extension highlight syntax in Obsidian, so highlights from your TickTick notes are preserved when you bring them into Obsidian.

**简体中文版：[README.zh-CN.md](./README.zh-CN.md)**

## Features

Supports two TickTick highlight syntaxes:

| Syntax | Effect |
| --- | --- |
| `::highlight::` | Highlight with the theme's default color |
| `=={#57dee2}highlight==` | Custom-colored highlight, tuned to match TickTick's actual rendering (lighten toward white by 60% by default) |

Example:

```markdown
::core interaction::
=={#57dee2}core interaction==
```

- Works in both Reading view and Live Preview; placing the cursor inside a highlight reveals the raw syntax, matching the feel of native `==highlight==`.
- Inline code, code blocks, math, and links are never touched.
- A setting lets you adjust the "highlight lighten ratio" (0–100%, default 60% to match TickTick).

## Installation

### Option 1: Obsidian community plugins (once listed)

Settings → Community plugins → Browse → search "obsidian-dida365-renderor" → Install → Enable.

### Option 2: Manual install (currently recommended)

1. Download `main.js`, `manifest.json`, `styles.css` from the latest [Release](https://github.com/ADE150/obsidian-dida365-renderor/releases).
2. Create the folder `.obsidian/plugins/obsidian-dida365-renderor/` in your vault and put the three files inside.
3. Reload Obsidian (Settings → About → Reload Obsidian, or restart).
4. Settings → Community plugins → enable "obsidian-dida365-renderor".

### Option 3: BRAT

1. Install the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin.
2. Add the repo `ADE150/obsidian-dida365-renderor` and install.

## Feedback

Please report issues via [GitHub Issues](https://github.com/ADE150/obsidian-dida365-renderor/issues).

## Development

```bash
npm install
npm run build   # build main.js
npm test        # unit tests
```
