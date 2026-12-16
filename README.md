<div align="center">

# BUI Vue · Blender-style UI components for Vue 3

**A Vue 3 component library for dense, keyboard-first tools — 29 components, Dark & Light themes, and a bilingual interactive workbench.**

[![Live Demo](https://img.shields.io/badge/demo-lincong1987.github.io%2Fbui--vue-blue)](https://lincong1987.github.io/bui-vue/)
[![npm version](https://img.shields.io/npm/v/@cleverlin/bui-vue.svg)](https://www.npmjs.com/package/@cleverlin/bui-vue)
[![License: GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)](https://github.com/lincong1987/bui-vue/blob/main/LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)

[English](https://github.com/lincong1987/bui-vue/blob/main/README.md) · [简体中文](https://github.com/lincong1987/bui-vue/blob/main/README.zh-CN.md)

![BUI Vue workbench overview](./.github/assets/overview-en.png)

</div>

## ✨ Overview

**BUI Vue** packages the dense, keyboard-first controls of a 3D tool into reusable Vue 3 components: collapsible panels, number scrubbing with formula entry, vector fields, checkboxes with drag-painting, searchable menus, pie menus, color pickers, lists, trees and canvas editors.

- **29 components** — 27 single-file components plus the `BuiSearchField` and `BuiPathField` presets.
- **Interaction rules built in** — drag a number to scrub (Shift = 10× finer, Ctrl = snap), click to type expressions like `2*pi`, Alt-drag a vector to move all axes, drag across checkboxes to paint a group, Ctrl+click a panel header to solo it, drag panel grips to reorder.
- **Blender Dark & Light palettes** — supplied as CSS custom properties; `applyBuiTheme("dark" | "light")` switches themes at runtime and any `--token` can be overridden.
- **Imperative overlays** — menu bar, fuzzy menus, F3 search palette, pie menus, context menus, modal dialogs and an HSV color picker layer share one keyboard model and one layer stack.
- **Bilingual live workbench** — the bundled demo switches between English and 中文 at any time, persists the choice, localizes menus, dialogs, tooltips, status messages and dynamic component text, and searches menu labels in both languages.
- **Lightweight stack** — Vue 3.5 + TypeScript 5.9 + Vite 8; plain CSS, no Tailwind or CSS-in-JS, and no runtime dependencies beyond Vue.

## 🖼️ Screenshots

| Material & HSV color picker | Widgets in Blender Light |
| --- | --- |
| ![Material page with color picker open](./.github/assets/material-en.png) | ![Widgets page in the light theme](./.github/assets/widgets-light.png) |

| 中文工作台 · 概览 | 菜单搜索（中文界面） |
| --- | --- |
| ![BUI Vue 中文界面](./.github/assets/overview-zh.png) | ![中文菜单与搜索页](./.github/assets/menus-zh.png) |

## 🚀 Quick start

Requires Node.js 20+ (developed on Node 24).

```bash
git clone https://github.com/lincong1987/bui-vue.git
cd bui-vue
npm install
npm run dev       # http://127.0.0.1:9867
```

| Script | Description |
| --- | --- |
| `npm run dev` | Start Vite on `http://127.0.0.1:9867` (127.0.0.1 only, strict port) |
| `npm run build` | Type-check with `vue-tsc --noEmit`, then build the demo into `dist/` |
| `npm run preview` | Serve `dist/` on `http://127.0.0.1:9867` |
| `npm run build:lib` | Build the component library into `dist-lib/bui-vue.js` + `dist-lib/style.css` |
| `prepare` | Runs on local `npm install` and before publishing; builds `dist-lib/` |

For GitHub Pages, the included workflow builds with `VITE_BASE=/bui-vue/` and copies `dist/index.html` to `dist/404.html`.

## 📦 Install

```bash
npm install @cleverlin/bui-vue
```

The package ships prebuilt files:

- `dist-lib/bui-vue.js` — 108 kB ES module (29.9 kB gzip), `vue` external.
- `dist-lib/style.css` — 20 kB component styles and theme tokens.

`vue` 3.5+ is installed as a dependency. To build from source instead, run `npm install` (which triggers `prepare`) or `npm run build:lib`.

### Register the plugin

```ts
// main.ts
import { createApp } from "vue";
import BuiVue, { applyBuiTheme, installBuiShortcuts } from "@cleverlin/bui-vue";
import "@cleverlin/bui-vue/style.css";
import App from "./App.vue";

applyBuiTheme("dark"); // "dark" | "light"
installBuiShortcuts(); // Ctrl+Z / Ctrl+Shift+Z, F3, Q, Escape, outside-click dismissal

createApp(App).use(BuiVue).mount("#app");
```

Or import components individually:

```vue
<script setup lang="ts">
import { ref } from "vue";
import { BuiPanel, BuiPanelGroup, BuiNumberSlider, BuiColorSwatch } from "@cleverlin/bui-vue";

const size = ref(1);
const color = ref([0.8, 0.2, 0.15, 1]);
</script>

<template>
  <BuiPanelGroup class="panel-stack">
    <BuiPanel panel-id="transform" title="Transform">
      <BuiNumberSlider label="Size" v-model="size" :min="0" :max="4" :step="0.1" description="Uniform scale" />
      <BuiColorSwatch label="Base Color" v-model="color" />
    </BuiPanel>
  </BuiPanelGroup>
</template>
```

Components keep their own local state when used without `v-model`; bind `v-model` when your app needs the value.

## 🧩 Components

| Component | Props / events | Highlights |
| --- | --- | --- |
| `BuiNumberField` | `v-model: number`, `label`, `min`, `max`, `step`, `precision`, `integer`, `suffix`, `slider`, `defaultValue`, `description`, `labelAlign`, `hideLabel`, `labelWidth`, `scrubScale`, `vectorIndex`; `change` | Scrub with hidden cursor, Shift 10× precision, Ctrl snap, edge-arrow ±step, click to type expressions (`2*pi`, `min(4,3)`, `1 if 3 > 2 else 0`), Ctrl+wheel, Ctrl+C/V, `-` negate, Backspace reset, right-click menu, Tab traversal, undo/redo. |
| `BuiNumberSlider` | Same as `BuiNumberField` | `BuiNumberField` preset with the blue fill bar and relative drag. |
| `BuiVectorField` | `v-model: number[]`, `axes`, `suffix`, `step`, `min`, `max`, `precision`, `integer`, `description`, `scrubScale`; `change` | Alt-drag moves all axes together; Ctrl+Alt+C/V copies and pastes the vector. |
| `BuiCheckbox` | `v-model: boolean`, `label`, `description`, `header`, `toggle`, `iconOn`, `iconOff`; `change` | Drag across checkboxes in a `.paint-scope` to paint them; one undo step for the group. |
| `BuiToggle` | Same as `BuiCheckbox` | `BuiCheckbox` preset with the toggle appearance. |
| `BuiEnumRow` | `v-model: string`, `items`, `label`, `icons`, `vertical`, `description`, `labelAlign`; `change` | Segmented buttons with undo; items may be strings or `{ label }` objects. |
| `BuiDropdown` | `v-model: string`, `items`, `icons`, `label`, `description`, `labelAlign`; `change` | Opens a menu layer anchored to the button; type-to-search and outside-click dismissal included. |
| `BuiTextField` | `v-model: string`, `label`, `placeholder`, `live`, `icon`, `description`, `labelAlign`, `hideLabel`, `mono`, `readOnly`, `type`; `change` | Per-edit text undo (Ctrl+Z inside the field), Enter commits, Escape reverts, Tab navigates. |
| `BuiSearchField` / `BuiPathField` | Same as `BuiTextField` | Presets with the `search` / `folder` icon. |
| `BuiHotkeyField` | `v-model: string`, `label`, `description`; `change` | Click, then press a shortcut combination ("Ctrl Shift S"). |
| `BuiButton` | `label`/`text`, `iconName`, `enabled`, `primary`, `emboss`, `description`; `click` | Text button with optional icon. |
| `BuiIconButton` | `iconName`, `description`, `enabled`, `emboss`, `active`; `click` | Compact icon button. |
| `BuiMenuButton` | `label`, `items`, `iconName`, `description`, `width` | Opens a menu and calls `item.action()`. |
| `BuiPopover` | `label`, `iconName`, `description`, `width`; default slot | Floating panel teleported into `#layers`; closes on outside click, Escape or anchor toggle. |
| `BuiMenuBar` | `menus: { label, items }[]` | Click to open, hover-switch between menus, type to fuzzy-search across submenus, arrow/Enter/Escape navigation; IME-friendly hidden search input. |
| `BuiPanel` | `title`, `panel-id`, `defaultCollapsed`, `v-model:collapsed`, `iconName`, `description`; `#header-extra`; `toggle`, `reorder` | Header click collapses with animation, Ctrl/Cmd+click soloes siblings, grip drag reorders inside a `BuiPanelGroup`. |
| `BuiPanelGroup` | `v-model:order` (optional) | Orders child panels by `panel-id`, coordinates solo and grip reordering. |
| `BuiTabs` | `v-model: number`, `tabs: string[] \| { key, label }[]`; `change`; slots named by tab key | Simple tab bar with content panes. |
| `BuiProgressBar` | `v-model: number` (0–1), `text` | Progress fill with optional label. |
| `BuiLabel` | `label`/`text`, `iconName`, `align`, `color`, `bold` | Small inline label. |
| `BuiColorSwatch` | `v-model: [r,g,b,a]`, `label`, `description`, `alpha`, `labelAlign`; `change` | Opens the HSV color picker (wheel, value strip, RGB/HSV/HSL sliders, Hex, eyedropper). |
| `BuiListView` | `items`, `rows`, `icons`, `v-model` index, `description`; `change`, `rename` | Wheel-scrolling window, double-click rename, undo. |
| `BuiTreeView` | `nodes`, `rows`, `columns`, `v-model` node, `description`; `change`, `toggle` | Expand/collapse hierarchy with per-row column toggles. |
| `BuiGridView` | `items: [name, rgba \| iconName][]`, `columns`, `v-model` index, `description`; `activate` | Swatch/icon tiles with selection. |
| `BuiColorRamp` | — | Canvas gradient bar, draggable stops, add/remove stop, stop-color swatch with picker. |
| `BuiCurveMapping` | — | Canvas tone curve with draggable control points. |
| `BuiHistogram` | — | Canvas histogram bars. |
| `BuiIcon` | `name`, `size` | Inline SVG icon from the built-in set (about 35 icons). |

### Services & runtime exports

- `openMenu({ anchor, x, y, width, items, onPick, searchable, alwaysSearch, placeholder, className, bar })` — imperative menu layer with fuzzy search, submenus and keyboard navigation.
- `setMenuSearchAlias(fn)` — registers a display-language alias for menu labels so searchable menus and dropdowns match both languages.
- `showContextMenu(x, y, items)`, `openSearchPalette({ commands, title, onPick })`, `openPieMenu({ x, y, title, items, onPick, holdKey })`.
- `openColorPicker({ anchor, value, alpha, onChange })`, `hsvToRgb`, `rgbToHsv`, `rgbToHsl`, `hslToRgb`.
- `openDialog({ title, body, buttons })`, `setStatus(text, kind?)`, `statusText`.
- `undoStack` (`push`, `undo`, `redo`, `clear`), `clipboard`.
- `layers`, `pushLayer`, `removeLayer`, `closeLayer`, `closeTopLayer`, `closeAllLayers`, `getOpenBarOwner`.
- `installBuiShortcuts({ onSearch?, onPie? })` — installs global shortcuts and overlay dismissal once; returns a cleanup function.
- `StringSearch` (Blender-style fuzzy menu search), `evalNumber(text)` (expression evaluator), `formatNumber` / `calcFloatPrecision`, `ICONS`.
- `THEMES`, `applyBuiTheme("dark" | "light")`, `applyTheme`.

## 🎨 Theming

`style.css` ships the **Blender Dark** tokens on `:root` and `applyBuiTheme("light")` swaps them to the **Blender Light** palette. Every component style reads those variables, so overriding a token on `:root` (or a subtree) retints the whole library:

```css
:root {
  --accent: #5680c2;
  --panel-back: #3d3d3d;
  --region-bg: #303030;
}
```

The token names follow the palette roles: `region-bg`, `header-bg`, `panel-back`, `panel-header`, `widget-inner`, `field-bg`, `accent`, `menu-bg`, `text`, `text-hi`, `text-muted`, `text-dim`, and more.

## 🌐 Bilingual workbench

The demo detects the browser language on first visit (Chinese browsers open in 中文, everything else in English) and remembers an explicit choice in `localStorage["bui-vue-lang"]`.

- The top bar has **中 / EN** buttons with `aria-pressed`; switching updates `<html lang>`, the document title, every page, menu, dialog, tooltip and status message.
- Localization lives in `src/i18n/`:
  - `index.ts` holds the reactive language state and `t(en, zh)` helper for the overview page and language controls.
  - `zh.ts` is the Chinese copy keyed by normalized English text, plus patterns for dynamic messages ("Added Bevel modifier (4 total)", "Undo: Change Amount", etc.).
  - `localizer.ts` is a `TreeWalker` + `MutationObserver` + `WeakMap` layer that translates the rendered DOM, including imperative menu, dialog and tooltip layers, while preserving the original English text for restoration.
- Code samples (`code`, `pre`, `textarea`, `script`, `style`, `noscript`, `svg`) and anything marked `data-no-i18n` are never translated.
- Menu search indexes both the English label and its Chinese alias, so queries like `ad cu`, `cylnder` or `圆柱` all find the right operator; a hidden focused input supports IME composition and paste.

Component-owned microcopy stays in English in the library itself; the workbench ships the Chinese dictionary for it. Consumers can reuse `src/i18n/zh.ts` as a starting point or supply their own dictionary.

## 🧭 Demo pages

| Page | What it demonstrates |
| --- | --- |
| **Overview** | Product tour, feature summary, component groups and quick-start code. |
| **Modifiers** | Stacked modifier panels, Add Modifier menu with fuzzy search, scrubbing/formula entry, checkbox painting, solo, collapse and grip reordering. |
| **Object** | Vector fields with Alt-drag and Ctrl+Alt+C/V, visibility toggles, checkbox grid, nested panels. |
| **Material** | Color swatches and HSV picker, color ramp, tone curves, histogram and preview tiles. |
| **Widgets** | Every input, list view, outliner, tabs, popover and filtered scroll list. |
| **Menus** | Fuzzy search field, embedded menu bar with Chinese/English search, Q pie menu, context menus and F3 command palette. |
| **Form** | A compact desktop-style form assembled from the components, including tabs and an About dialog. |

## 🗂️ Project structure

```text
bui-vue/
  index.html
  package.json / vite.config.ts / vite.lib.config.ts / tsconfig.json
  src/
    main.ts                  # mounts the demo, applies theme, language and menu search aliases
    i18n/
      index.ts               # language state, localStorage, document title/lang, t()
      zh.ts                  # Chinese dictionary + dynamic patterns
      localizer.ts           # DOM localization layer (TreeWalker + MutationObserver)
    lib/                     # ★ the component library
      index.ts               # default plugin + all component/service exports
      styles/bui.css         # component styles + theme tokens
      core/                  # expr, search, theme, menu, colorpicker, runtime, format, icons, groups, checkboxPaint
      components/            # 27 Vue 3 SFCs
    demo/
      DemoApp.vue            # workbench shell: top bar, sidebar, pages, status bar, layers
      demo-menus.ts          # demo menus, F3 command catalog, pie items
      demo.css               # shell + page styles
      pages/                 # Overview, Modifiers (+ ModifierPanel), Object, Material, Widgets, Menus, Form
  public/favicon.svg
  .github/assets/            # README screenshots
  .github/workflows/deploy.yml
  README.md / README.zh-CN.md / LICENSE
```

## ✅ Verification

The repository is verified with `vue-tsc --noEmit` and headless Chromium (Playwright) against both the Vite dev server and the production build:

- **Functional walkthrough**: all seven pages, 146 checks — number scrubbing, formulas, context menus, sliders, enum rows, dropdowns, checkbox painting, panels, vector fields, color picker, list/tree/tabs/popover, fuzzy and IME menu search, pie menu, F3 palette, Form dialog and theme persistence.
- **Bilingual suite**: 157 checks — browser-language default, Chinese/English toggle, persistence across reload, every page and overlay localized, dynamic status messages, cross-language menu search, tooltip/dialog localization, no unexpected English tokens in Chinese mode, and clean restoration to English.
- **Sub-path build**: 36 checks — `VITE_BASE=/bui-vue/` build served under `/bui-vue/` with no requests outside the base path, plus library bundle checks (`dist-lib/bui-vue.js` externalizes Vue and ships CSS tokens).
- **Zero console errors, page errors or failed requests** in all runs.

```bash
npm run build      # vue-tsc --noEmit && vite build
npm run build:lib  # library bundle + styles
```

## ⚠️ Known limitations

- **Scope:** BUI Vue is a browser DOM/CSS/SVG/Canvas component library. It has no SDF/GPU rasterizer, no native OS window hosts, no file browser or node editor, and ships an icon set of about 35 simplified icons rather than Blender's full 787.
- **Declarations:** `build:lib` emits JavaScript and CSS without `.d.ts` files. The source is TypeScript with loose checking, and the ported core algorithm modules (`expr`, `search`, `theme`, `menu`, `colorpicker`) use `@ts-nocheck`.
- **Module-level state:** the undo stack, clipboard, floating-layer stack and status bus are shared module singletons. Multiple instances on one page work, but separate Vue apps in the same document share undo/clipboard/layer state.
- **Shortcuts:** global keys (Ctrl+Z/Ctrl+Shift+Z, F3, Q, hovered-number Ctrl+C/V/`-`/Backspace) require calling `installBuiShortcuts()` once from the app root. Local widget interactions, context menus and undo buttons work without it.
- **Theme scope:** `applyBuiTheme()` writes tokens to `<html>`. For a nested theme, override the `--*` variables on a container instead.
- **Browser coverage:** automated interaction tests run in Chromium. Pointer Events, `setPointerCapture`, Canvas 2D and IME composition are used; Safari and Firefox are not covered by the automated suite.
- **Distribution:** the npm package ships prebuilt ES module + CSS without a standalone documentation site or TypeScript declarations; source lives in `src/lib` if you want to copy components directly.

## 📄 License

GNU General Public License v3.0 or later — see [LICENSE](https://github.com/lincong1987/bui-vue/blob/main/LICENSE).
