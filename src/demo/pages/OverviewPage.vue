<script setup lang="ts">
import { computed, inject } from "vue";
import BuiButton from "@lib/components/BuiButton.vue";
import BuiIcon from "@lib/components/BuiIcon.vue";
import { useI18n } from "../../i18n";

const { t } = useI18n();
const ctx = inject<any>("demoCtx", null);

const stats = computed(() => [
  { value: "29", label: t("Vue components", "Vue 组件"), sub: t("27 SFCs + 2 field presets", "27 个 SFC + 2 个字段预设") },
  { value: "2", label: t("Blender palettes", "Blender 色板"), sub: t("Dark and Light token sets", "暗色与亮色两套 token") },
  { value: "7", label: t("interactive demo pages", "交互演示页"), sub: t("Every control is editable", "每个控件都能实际操作") },
  { value: "2", label: t("languages", "界面语言"), sub: t("Chinese / English, remembered", "中文 / English，自动记忆") },
  { value: "0", label: t("extra runtime dependencies", "额外运行时依赖"), sub: t("Vue 3 is the only dependency", "仅依赖 Vue 3") },
  { value: "TS", label: t("typed SFC source", "TypeScript SFC 源码"), sub: t("Vue 3.5 · Vite 8", "Vue 3.5 · Vite 8") },
]);

const groups = computed(() => [
  {
    icon: "widgets",
    title: t("Inputs & values", "输入与数值"),
    names:
      "BuiNumberField · BuiNumberSlider · BuiVectorField · BuiCheckbox · BuiToggle · BuiEnumRow · BuiDropdown · BuiTextField · BuiSearchField · BuiPathField · BuiHotkeyField · BuiColorSwatch",
    note: t(
      "Scrubbing, formula entry, vector groups, drag-painting, inline editing and text undo.",
      "拖动调值、公式输入、向量联动、拖拽勾选、行内编辑与文本撤销。",
    ),
  },
  {
    icon: "widgets",
    title: t("Layout & containers", "布局与容器"),
    names: "BuiPanel · BuiPanelGroup · BuiPopover · BuiTabs · BuiListView · BuiTreeView · BuiGridView · BuiLabel",
    note: t(
      "Collapsible panels with solo and grip reordering, tabs, popovers, and list, tree and grid views.",
      "可折叠面板支持单独展开与拖动排序，另有标签页、弹出层以及列表、树和网格视图。",
    ),
  },
  {
    icon: "menu",
    title: t("Menus & actions", "菜单与操作"),
    names: "BuiMenuBar · BuiMenuButton · BuiButton · BuiIconButton · BuiProgressBar · BuiIcon",
    note: t(
      "Searchable menus, pie menus, context menus, buttons and a compact built-in icon set.",
      "可输入搜索的菜单、饼菜单、右键菜单、按钮以及精简的内置图标集。",
    ),
  },
  {
    icon: "material",
    title: t("Color & canvas", "颜色与画布"),
    names: "BuiColorRamp · BuiCurveMapping · BuiHistogram",
    note: t(
      "Canvas editors for gradients, tone curves and histograms, paired with an HSV color picker service.",
      "用于渐变、色调曲线与直方图的画布编辑器，并配套 HSV 取色器服务。",
    ),
  },
  {
    icon: "gear",
    title: t("Services & runtime", "服务与运行时"),
    names: "openMenu · openSearchPalette · openPieMenu · openColorPicker · openDialog · undoStack · installBuiShortcuts",
    note: t(
      "Imperative overlays, clipboard, undo/redo, tooltips and global keyboard shortcuts.",
      "命令式浮层、剪贴板、撤销/重做、工具提示与全局键盘快捷键。",
    ),
  },
]);

const code = `import { createApp } from "vue";
import BuiVue, { applyBuiTheme, installBuiShortcuts } from "@cleverlin/bui-vue";
import "@cleverlin/bui-vue/style.css";

applyBuiTheme("dark");     // "dark" | "light"
installBuiShortcuts();     // Ctrl+Z, F3, Q, Escape ...

createApp(App).use(BuiVue).mount("#app");`;
</script>

<template>
  <div class="section-title">
    <span>{{ t("Overview", "概览") }}</span>
    <small>{{ t("A Vue 3 component library for dense, keyboard-first tools", "面向高密度、键盘优先工具的 Vue 3 组件库") }}</small>
  </div>

  <div class="hero-card overview-hero">
    <div class="hero-left">
      <h2>{{ t("Blender-style interfaces, built with Vue 3.", "用 Vue 3 构建 Blender 风格界面。") }}</h2>
      <p>
        {{
          t(
            "BUI Vue packages the dense, keyboard-first controls of a 3D tool into reusable Vue 3 components: panels, numeric scrubbing, vector fields, searchable menus, pie menus and color editors.",
            "BUI Vue 把三维工具里高密度、键盘优先的控件做成可复用的 Vue 3 组件：面板、数值拖动、向量字段、可搜索菜单、饼菜单与颜色编辑器。",
          )
        }}
      </p>
      <div class="overview-cta">
        <BuiButton
          :label="t('Open Modifiers demo', '打开修改器演示')"
          icon-name="modifier"
          :primary="true"
          @click="ctx?.setPage?.('modifiers')"
        />
        <BuiButton
          :label="t('Browse all widgets', '浏览全部组件')"
          icon-name="widgets"
          @click="ctx?.setPage?.('widgets')"
        />
      </div>
    </div>
    <div class="hero-badges">
      <span class="badge">{{ t("29 components", "29 个组件") }}</span>
      <span class="badge">{{ t("Vue 3.5 + TypeScript", "Vue 3.5 + TypeScript") }}</span>
      <span class="badge">{{ t("Dark + Light themes", "暗色 + 亮色主题") }}</span>
      <span class="badge">{{ t("Bilingual workbench", "中文 / English 工作台") }}</span>
    </div>
  </div>

  <div class="stat-grid">
    <div v-for="s in stats" :key="s.label" class="stat-card">
      <div class="stat-value">{{ s.value }}</div>
      <div class="stat-label">{{ s.label }}</div>
      <div class="stat-sub">{{ s.sub }}</div>
    </div>
  </div>

  <h3 class="page-h3">{{ t("What is inside", "内容一览") }}</h3>
  <div class="feature-grid">
    <div v-for="g in groups" :key="g.title" class="feature-card">
      <div class="feature-head">
        <span class="feature-icon"><BuiIcon :name="g.icon" :size="15" /></span>
        <strong>{{ g.title }}</strong>
      </div>
      <div class="feature-names">{{ g.names }}</div>
      <p>{{ g.note }}</p>
    </div>
  </div>

  <h3 class="page-h3">{{ t("Quick start", "快速开始") }}</h3>
  <div class="overview-start">
    <pre class="code-block" data-no-i18n><code>{{ code }}</code></pre>
    <div class="overview-notes">
      <div class="note-card">
        <h4>{{ t("Design tokens", "设计 Token") }}</h4>
        <p>
          {{
            t(
              "Dark and Light palettes ship as CSS variables. Call applyBuiTheme(\"dark\" | \"light\") or override any --token on :root to match your own palette.",
              "暗色与亮色色板以 CSS 变量提供。调用 applyBuiTheme(\"dark\" | \"light\")，或在 :root 上覆盖任意 --token 来匹配自己的配色。",
            )
          }}
        </p>
      </div>
      <div class="note-card">
        <h4>{{ t("Keyboard-first", "键盘优先") }}</h4>
        <p>
          {{
            t(
              "Ctrl+Z and Ctrl+Shift+Z undo, F3 opens search, Q opens the pie menu, and Tab walks through fields. installBuiShortcuts() wires the global keys once.",
              "Ctrl+Z 与 Ctrl+Shift+Z 撤销/重做，F3 打开搜索，Q 打开饼菜单，Tab 在字段间移动。installBuiShortcuts() 一次接入全局快捷键。",
            )
          }}
        </p>
      </div>
    </div>
  </div>

  <div class="note-card overview-foot">
    <h4>{{ t("About the workbench", "关于工作台") }}</h4>
    <p>
      {{
        t(
          "This site is the live demo for the library. Use the sidebar or the menu bar to jump between pages; every field, panel, menu and color control is powered by the same components exported from the package.",
          "本站是组件库的在线演示。通过侧栏或菜单栏在各页面间切换；所有字段、面板、菜单和颜色控件都由组件库导出的同一套组件驱动。",
        )
      }}
    </p>
  </div>
</template>
