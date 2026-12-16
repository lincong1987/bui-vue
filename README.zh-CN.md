<div align="center">

# BUI Vue · 面向 Vue 3 的 Blender 风格 UI 组件库

**为高密度、键盘优先的工具打造的 Vue 3 组件库 —— 29 个组件、明暗双主题，以及一个中英双语交互工作台。**

[![在线体验](https://img.shields.io/badge/demo-lincong1987.github.io%2Fbui--vue-blue)](https://lincong1987.github.io/bui-vue/)
[![npm 版本](https://img.shields.io/npm/v/@cleverlin/bui-vue.svg)](https://www.npmjs.com/package/@cleverlin/bui-vue)
[![许可证：GPL-3.0-or-later](https://img.shields.io/badge/license-GPL--3.0--or--later-blue)](https://github.com/lincong1987/bui-vue/blob/main/LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vue.js&logoColor=white)](https://vuejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)

[English](https://github.com/lincong1987/bui-vue/blob/main/README.md) · [简体中文](https://github.com/lincong1987/bui-vue/blob/main/README.zh-CN.md)

![BUI Vue 工作台概览（中文界面）](./.github/assets/overview-zh.png)

</div>

## ✨ 简介

**BUI Vue** 把三维工具中高密度、键盘优先的交互控件封装为可复用的 Vue 3 组件：可折叠面板、支持公式输入的数值拖动框、向量字段、可拖拽批量勾选的复选框、可输入搜索的菜单、饼菜单、取色器、列表、大纲树与画布编辑器。

- **29 个组件** —— 27 个单文件组件，加上 `BuiSearchField` 与 `BuiPathField` 两个字段预设。
- **内置交互规则** —— 拖动数值连续调值（Shift 精度提高 10 倍、Ctrl 吸附）、点击后输入 `2*pi` 这类表达式、Alt 拖动向量同步所有轴、在复选框上拖拽批量切换、Ctrl 单击面板标题单独展开、拖动面板握把排序。
- **Blender 暗色与亮色色板** —— 以 CSS 自定义属性提供；`applyBuiTheme("dark" | "light")` 可在运行时切换主题，任意 `--token` 都可以覆盖。
- **命令式浮层** —— 菜单栏、模糊搜索菜单、F3 搜索面板、饼菜单、右键菜单、模态对话框以及 HSV 取色器浮层共用同一套键盘模型与浮层栈。
- **双语交互工作台** —— 自带演示可在 English 与中文之间随时切换并记住选择；菜单、对话框、工具提示、状态消息与组件动态文案都会随语言更新，菜单搜索同时支持中英文标签。
- **轻量技术栈** —— Vue 3.5 + TypeScript 5.9 + Vite 8；纯 CSS，无 Tailwind 或 CSS-in-JS，除 Vue 外没有运行时依赖。

## 🖼️ 界面截图

| 材质页与 HSV 取色器 | 亮色主题 · 组件页 |
| --- | --- |
| ![打开取色器的材质页](./.github/assets/material-en.png) | ![亮色主题下的组件页](./.github/assets/widgets-light.png) |

| 中文工作台 · 概览 | 菜单搜索（中文界面） |
| --- | --- |
| ![BUI Vue 中文界面](./.github/assets/overview-zh.png) | ![中文菜单与搜索页](./.github/assets/menus-zh.png) |

## 🚀 快速开始

需要 Node.js 20+（开发环境为 Node 24）。

```bash
git clone https://github.com/lincong1987/bui-vue.git
cd bui-vue
npm install
npm run dev       # http://127.0.0.1:9867
```

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 在 `http://127.0.0.1:9867` 启动 Vite 开发服务器（仅监听 127.0.0.1，固定端口） |
| `npm run build` | 先用 `vue-tsc --noEmit` 做类型检查，再构建演示站到 `dist/` |
| `npm run preview` | 在 `http://127.0.0.1:9867` 预览 `dist/` |
| `npm run build:lib` | 构建组件库到 `dist-lib/bui-vue.js` 与 `dist-lib/style.css` |
| `prepare` | 在本地 `npm install` 与发布前执行，生成 `dist-lib/` |

仓库内置的 GitHub Pages 工作流会使用 `VITE_BASE=/bui-vue/` 构建，并把 `dist/index.html` 复制为 `dist/404.html`。

## 📦 安装

```bash
npm install @cleverlin/bui-vue
```

`@cleverlin/bui-vue` 随包提供预构建文件：

- `dist-lib/bui-vue.js` —— 108 kB 的 ES 模块（gzip 后 29.9 kB），`vue` 外部化。
- `dist-lib/style.css` —— 20 kB 的组件样式与主题 token。

`vue` 3.5+ 会作为依赖一并安装。如需从源码构建，执行 `npm install`（触发 `prepare`）或 `npm run build:lib` 即可。

### 注册插件

```ts
// main.ts
import { createApp } from "vue";
import BuiVue, { applyBuiTheme, installBuiShortcuts } from "@cleverlin/bui-vue";
import "@cleverlin/bui-vue/style.css";
import App from "./App.vue";

applyBuiTheme("dark"); // "dark" | "light"
installBuiShortcuts(); // Ctrl+Z / Ctrl+Shift+Z、F3、Q、Escape、点击外部关闭浮层

createApp(App).use(BuiVue).mount("#app");
```

也可以按需单独引入组件：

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

不传 `v-model` 时组件会自行维护内部状态；需要读取值时再绑定 `v-model`。

## 🧩 组件一览

| 组件 | 属性 / 事件 | 亮点 |
| --- | --- | --- |
| `BuiNumberField` | `v-model: number`、`label`、`min`、`max`、`step`、`precision`、`integer`、`suffix`、`slider`、`defaultValue`、`description`、`labelAlign`、`hideLabel`、`labelWidth`、`scrubScale`、`vectorIndex`；`change` | 隐藏光标连续拖动、Shift 10 倍精度、Ctrl 吸附、两侧箭头步进、点击输入公式（`2*pi`、`min(4,3)`、`1 if 3 > 2 else 0`）、Ctrl+滚轮、Ctrl+C/V、`-` 取反、Backspace 恢复默认值、右键菜单、Tab 遍历、撤销/重做。 |
| `BuiNumberSlider` | 同 `BuiNumberField` | 带蓝色填充条与相对拖动的 `BuiNumberField` 预设。 |
| `BuiVectorField` | `v-model: number[]`、`axes`、`suffix`、`step`、`min`、`max`、`precision`、`integer`、`description`、`scrubScale`；`change` | Alt 拖动同步所有轴；Ctrl+Alt+C/V 复制粘贴整个向量。 |
| `BuiCheckbox` | `v-model: boolean`、`label`、`description`、`header`、`toggle`、`iconOn`、`iconOff`；`change` | 在 `.paint-scope` 内拖拽批量切换；整组只占一步撤销。 |
| `BuiToggle` | 同 `BuiCheckbox` | 开关外观的 `BuiCheckbox` 预设。 |
| `BuiEnumRow` | `v-model: string`、`items`、`label`、`icons`、`vertical`、`description`、`labelAlign`；`change` | 带撤销的分段按钮；`items` 可为字符串或 `{ label }` 对象。 |
| `BuiDropdown` | `v-model: string`、`items`、`icons`、`label`、`description`、`labelAlign`；`change` | 在按钮下方打开菜单浮层，支持输入搜索与点击外部关闭。 |
| `BuiTextField` | `v-model: string`、`label`、`placeholder`、`live`、`icon`、`description`、`labelAlign`、`hideLabel`、`mono`、`readOnly`、`type`；`change` | 每次编辑单独记入撤销（在字段内按 Ctrl+Z 即可撤回）、Enter 提交、Escape 还原、Tab 切换字段。 |
| `BuiSearchField` / `BuiPathField` | 同 `BuiTextField` | 分别带 `search` / `folder` 图标的字段预设。 |
| `BuiHotkeyField` | `v-model: string`、`label`、`description`；`change` | 点击后按下组合键即可录制（如 “Ctrl Shift S”）。 |
| `BuiButton` | `label`/`text`、`iconName`、`enabled`、`primary`、`emboss`、`description`；`click` | 可选图标的文字按钮。 |
| `BuiIconButton` | `iconName`、`description`、`enabled`、`emboss`、`active`；`click` | 紧凑的图标按钮。 |
| `BuiMenuButton` | `label`、`items`、`iconName`、`description`、`width` | 点击打开菜单并调用 `item.action()`。 |
| `BuiPopover` | `label`、`iconName`、`description`、`width`；默认插槽 | 通过 Teleport 挂到 `#layers` 的浮动面板；点击外部、Escape 或再次点击按钮时关闭。 |
| `BuiMenuBar` | `menus: { label, items }[]` | 点击展开、悬停切换菜单，输入即可跨子菜单模糊搜索，支持方向键/Enter/Escape 操作；内置兼容输入法的隐藏搜索框。 |
| `BuiPanel` | `title`、`panel-id`、`defaultCollapsed`、`v-model:collapsed`、`iconName`、`description`；`#header-extra` 插槽；`toggle`、`reorder` | 点击标题折叠并带动画，Ctrl/Cmd+单击单独展开，拖动握把在 `BuiPanelGroup` 内排序。 |
| `BuiPanelGroup` | `v-model:order`（可选） | 按 `panel-id` 排列子面板，协调单独展开与握把排序。 |
| `BuiTabs` | `v-model: number`、`tabs: string[] \| { key, label }[]`；`change`；以标签 key 命名的插槽 | 简洁的标签栏与内容面板。 |
| `BuiProgressBar` | `v-model: number`（0–1）、`text` | 带可选文字的进度条。 |
| `BuiLabel` | `label`/`text`、`iconName`、`align`、`color`、`bold` | 小号行内标签。 |
| `BuiColorSwatch` | `v-model: [r,g,b,a]`、`label`、`description`、`alpha`、`labelAlign`；`change` | 打开 HSV 取色器（色轮、明度条、RGB/HSV/HSL 滑条、十六进制输入、吸管）。 |
| `BuiListView` | `items`、`rows`、`icons`、`v-model` 索引、`description`；`change`、`rename` | 滚轮滚动的列表窗口、双击重命名、撤销。 |
| `BuiTreeView` | `nodes`、`rows`、`columns`、`v-model` 节点、`description`；`change`、`toggle` | 可展开收起的层级树，每行带列开关。 |
| `BuiGridView` | `items: [name, rgba \| iconName][]`、`columns`、`v-model` 索引、`description`；`activate` | 色块/图标平铺与选中。 |
| `BuiColorRamp` | — | 画布渐变条、可拖动色标、增删色标、当前色标取色。 |
| `BuiCurveMapping` | — | 画布色调曲线，带可拖动控制点。 |
| `BuiHistogram` | — | 画布直方图。 |
| `BuiIcon` | `name`、`size` | 内置 SVG 图标（约 35 个）。 |

### 服务与运行时导出

- `openMenu({ anchor, x, y, width, items, onPick, searchable, alwaysSearch, placeholder, className, bar })` —— 命令式菜单浮层，带模糊搜索、子菜单与键盘导航。
- `setMenuSearchAlias(fn)` —— 为菜单标签注册当前显示语言的别名，让菜单与下拉框同时支持中英文搜索。
- `showContextMenu(x, y, items)`、`openSearchPalette({ commands, title, onPick })`、`openPieMenu({ x, y, title, items, onPick, holdKey })`。
- `openColorPicker({ anchor, value, alpha, onChange })`、`hsvToRgb`、`rgbToHsv`、`rgbToHsl`、`hslToRgb`。
- `openDialog({ title, body, buttons })`、`setStatus(text, kind?)`、`statusText`。
- `undoStack`（`push`、`undo`、`redo`、`clear`）、`clipboard`。
- `layers`、`pushLayer`、`removeLayer`、`closeLayer`、`closeTopLayer`、`closeAllLayers`、`getOpenBarOwner`。
- `installBuiShortcuts({ onSearch?, onPie? })` —— 一次性接入全局快捷键与浮层点击外部关闭，返回清理函数。
- `StringSearch`（Blender 风格模糊菜单搜索）、`evalNumber(text)`（表达式求值）、`formatNumber` / `calcFloatPrecision`、`ICONS`。
- `THEMES`、`applyBuiTheme("dark" | "light")`、`applyTheme`。

## 🎨 主题

`style.css` 在 `:root` 上内置 **Blender Dark** token，`applyBuiTheme("light")` 会切换为 **Blender Light** 色板。所有组件样式都读取这些变量，因此在 `:root`（或某个子树）上覆盖任意 token 即可整体换肤：

```css
:root {
  --accent: #5680c2;
  --panel-back: #3d3d3d;
  --region-bg: #303030;
}
```

token 名称对应色板角色：`region-bg`、`header-bg`、`panel-back`、`panel-header`、`widget-inner`、`field-bg`、`accent`、`menu-bg`、`text`、`text-hi`、`text-muted`、`text-dim` 等。

## 🌐 双语工作台

演示站首次访问时会根据浏览器语言决定界面语言（中文浏览器打开为中文，其余为英文），并把手动选择保存在 `localStorage["bui-vue-lang"]`。

- 顶栏提供 **中 / EN** 两个带 `aria-pressed` 的按钮；切换后会同步更新 `<html lang>`、页面标题、所有页面、菜单、对话框、工具提示与状态消息。
- 本地化代码集中在 `src/i18n/`：
  - `index.ts`：响应式语言状态与 `t(en, zh)` 辅助函数（用于概览页与语言按钮）。
  - `zh.ts`：以规范化后的英文原文为键的中文词典，以及处理动态消息的模式（如 "Added Bevel modifier (4 total)"、"Undo: Change Amount"）。
  - `localizer.ts`：`TreeWalker` + `MutationObserver` + `WeakMap` 的 DOM 本地化层，负责渲染后的文本以及命令式菜单、对话框、工具提示浮层，并保存英文原文以便完整还原。
- 代码示例（`code`、`pre`、`textarea`、`script`、`style`、`noscript`、`svg`）以及带 `data-no-i18n` 标记的节点不会被翻译。
- 菜单搜索同时索引英文标签与中文别名，因此 `ad cu`、`cylnder` 或 `圆柱` 都能找到对应操作；隐藏的聚焦输入框用于支持输入法组合输入与粘贴。

组件库自身的固定文案保持英文；工作台随包附带对应的中文词典。使用方可以复用 `src/i18n/zh.ts` 作为起点，或替换为自己的词典。

## 🧭 演示页面

| 页面 | 演示内容 |
| --- | --- |
| **概览 Overview** | 组件库介绍、特点、组件分组与快速开始代码。 |
| **修改器 Modifiers** | 堆叠的修改器面板、带模糊搜索的“添加修改器”菜单、拖动/公式输入、复选框批量勾选、单独展开、折叠与握把排序。 |
| **物体 Object** | 支持 Alt 拖动与 Ctrl+Alt+C/V 的向量字段、可见性开关、复选框网格与嵌套面板。 |
| **材质 Material** | 色块与 HSV 取色器、颜色渐变、色调曲线、直方图与预览平铺。 |
| **组件 Widgets** | 各类输入控件、列表视图、大纲树、标签页、弹出层与可筛选滚动列表。 |
| **菜单 Menus** | 模糊搜索框、支持中英文搜索的嵌入菜单栏、Q 饼菜单、右键菜单与 F3 命令面板。 |
| **表单 Form** | 用组件拼装的紧凑桌面风格表单，包含标签页与“关于”对话框。 |

## 🗂️ 项目结构

```text
bui-vue/
  index.html
  package.json / vite.config.ts / vite.lib.config.ts / tsconfig.json
  src/
    main.ts                  # 挂载演示、应用主题、语言与菜单搜索别名
    i18n/
      index.ts               # 语言状态、localStorage、页面标题/lang、t()
      zh.ts                  # 中文词典与动态模式
      localizer.ts           # DOM 本地化层（TreeWalker + MutationObserver）
    lib/                     # ★ 组件库本体
      index.ts               # 默认插件与全部组件/服务导出
      styles/bui.css         # 组件样式与主题 token
      core/                  # expr、search、theme、menu、colorpicker、runtime、format、icons、groups、checkboxPaint
      components/            # 27 个 Vue 3 单文件组件
    demo/
      DemoApp.vue            # 工作台外壳：顶栏、侧栏、页面、状态栏与浮层容器
      demo-menus.ts          # 演示菜单、F3 命令目录与饼菜单项
      demo.css               # 外壳与页面样式
      pages/                 # Overview、Modifiers（含 ModifierPanel）、Object、Material、Widgets、Menus、Form
  public/favicon.svg
  .github/assets/            # README 截图
  .github/workflows/deploy.yml
  README.md / README.zh-CN.md / LICENSE
```

## ✅ 验证

项目已通过 `vue-tsc --noEmit`，并使用无头 Chromium（Playwright）在 Vite 开发服务器与生产构建上完成验证：

- **功能遍历**：7 个页面共 146 项检查 —— 数值拖动、公式输入、右键菜单、滑块、枚举行、下拉框、复选框批量勾选、面板、向量字段、取色器、列表/树/标签页/弹出层、模糊与输入法菜单搜索、饼菜单、F3 面板、表单对话框以及主题持久化。
- **双语套件**：157 项检查 —— 浏览器语言默认值、中英文切换、刷新后保持、所有页面与浮层本地化、动态状态消息、跨语言菜单搜索、工具提示/对话框本地化、中文模式下无意外英文残留，以及切回英文后的完整还原。
- **子路径构建**：36 项检查 —— `VITE_BASE=/bui-vue/` 构建产物在 `/bui-vue/` 下可用且无越界请求；同时检查组件库产物（`dist-lib/bui-vue.js` 外部化 Vue，样式包含主题 token）。
- 所有运行均为 **0 控制台错误、0 页面异常、0 失败请求**。

```bash
npm run build      # vue-tsc --noEmit && vite build
npm run build:lib  # 组件库产物 + 样式
```

## ⚠️ 已知限制

- **范围**：BUI Vue 是浏览器端 DOM/CSS/SVG/Canvas 组件库，不包含 SDF/GPU 光栅化、原生系统窗口宿主、文件浏览器或节点编辑器；内置图标是约 35 个简化 SVG 图标，而非 Blender 完整的 787 个图标。
- **类型声明**：`build:lib` 只输出 JavaScript 与 CSS，不生成 `.d.ts`。源码使用 TypeScript 的宽松检查，核心算法模块（`expr`、`search`、`theme`、`menu`、`colorpicker`）带有 `@ts-nocheck`。
- **模块级状态**：撤销栈、剪贴板、浮层栈与状态栏是模块级单例。同页多实例可以正常工作，但同一文档内的多个 Vue 应用会共享撤销/剪贴板/浮层状态。
- **快捷键**：全局快捷键（Ctrl+Z/Ctrl+Shift+Z、F3、Q，以及悬停数字字段时的 Ctrl+C/V/`-`/Backspace）需要在应用入口调用一次 `installBuiShortcuts()`。不调用时，控件自身拖动、公式、右键菜单与撤销按钮仍可使用。
- **主题作用域**：`applyBuiTheme()` 把 token 写到 `<html>`。如需局部主题，请在容器上覆盖 `--*` 变量。
- **浏览器覆盖**：自动化交互测试在 Chromium 中运行。实现使用 Pointer Events、`setPointerCapture`、Canvas 2D 与输入法组合事件；Safari 与 Firefox 未纳入自动化测试。
- **分发方式**：npm 包提供预构建的 ES 模块与 CSS，没有独立文档站，也暂不包含 TypeScript 声明；需要直接复制组件时源码位于 `src/lib`。

## 📄 许可证

GNU General Public License v3.0 或更高版本 —— 见 [LICENSE](https://github.com/lincong1987/bui-vue/blob/main/LICENSE)。
