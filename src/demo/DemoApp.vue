<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, reactive, ref } from "vue";
import BuiIcon from "../lib/components/BuiIcon.vue";
import BuiMenuBar from "../lib/components/BuiMenuBar.vue";
import { applyTheme, THEMES } from "../lib/core/theme";
import { openPieMenu, openSearchPalette } from "../lib/core/menu";
import { installBuiShortcuts, setStatus } from "../lib/core/runtime";
import { useI18n } from "../i18n";
import { buildCommandCatalog, buildMenuSpecs, PIE_ITEMS } from "./demo-menus";
import OverviewPage from "./pages/OverviewPage.vue";
import ModifiersPage from "./pages/ModifiersPage.vue";
import ObjectPage from "./pages/ObjectPage.vue";
import MaterialPage from "./pages/MaterialPage.vue";
import WidgetsPage from "./pages/WidgetsPage.vue";
import MenusPage from "./pages/MenusPage.vue";
import FormPage from "./pages/FormPage.vue";

const { lang, t, setLang } = useI18n();

const defs = [
  { id: "overview", label: "Overview", icon: "grid", breadcrumb: "BUI Vue › Overview", component: OverviewPage },
  { id: "modifiers", label: "Modifiers", icon: "modifier", breadcrumb: "Demos › Modifiers", component: ModifiersPage },
  { id: "object", label: "Object", icon: "object", breadcrumb: "Demos › Object", component: ObjectPage },
  { id: "material", label: "Material", icon: "material", breadcrumb: "Demos › Material", component: MaterialPage },
  { id: "widgets", label: "Widgets", icon: "widgets", breadcrumb: "Demos › Widgets", component: WidgetsPage },
  { id: "menus", label: "Menus", icon: "menu", breadcrumb: "Demos › Menus", component: MenusPage },
  { id: "form", label: "Form", icon: "file", breadcrumb: "Demos › Form", component: FormPage },
];

const THEME_KEY = "bui-vue-theme";

const state = reactive({
  theme: (localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark") as "dark" | "light",
  page: "overview",
});

const pageDefs = defs;
const commands = ref<any[]>([]);
let cleanupShortcuts: (() => void) | null = null;

const activeDef = computed(() => pageDefs.find((d) => d.id === state.page) || pageDefs[0]);
const themeLabel = computed(() => (state.theme === "dark" ? "Blender Dark" : "Blender Light"));
const themeTip = computed(() => `Theme: ${THEMES[state.theme].label} (click to switch)`);

function setPage(id: string) {
  if (!pageDefs.some((d) => d.id === id)) return;
  state.page = id;
  try {
    history.replaceState(null, "", `#${id}`);
  } catch {
    // ignore
  }
}

function syncPageFromHash() {
  const fromHash = location.hash.replace("#", "");
  if (pageDefs.some((d) => d.id === fromHash)) state.page = fromHash;
}

function applyCurrentTheme() {
  applyTheme(state.theme);
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, state.theme);
  applyCurrentTheme();
  setStatus(`Theme: ${THEMES[state.theme].label}`);
}

function openSearch() {
  openSearchPalette({
    commands: commands.value,
    onPick: (cmd: any) => {
      if (typeof cmd.action === "function") cmd.action();
      setStatus("Search: " + cmd.label);
    },
  });
}

function openPie(x: number | null, y: number | null, holdKey: string | null = null) {
  openPieMenu({
    x,
    y,
    title: "Mode",
    items: PIE_ITEMS,
    holdKey,
    onPick: (item: any) => {
      setStatus(`Pie picked: ${item.label}`);
    },
  });
}

const ctx = {
  setPage,
  toggleTheme,
  openSearch,
};

provide("demoCtx", ctx);
const menuSpecs = buildMenuSpecs(ctx);
commands.value = buildCommandCatalog(ctx, menuSpecs);

onMounted(() => {
  applyCurrentTheme();
  syncPageFromHash();
  window.addEventListener("hashchange", syncPageFromHash);
  cleanupShortcuts = installBuiShortcuts({
    onSearch: openSearch,
    onPie: (x, y) => openPie(x, y, "q"),
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("hashchange", syncPageFromHash);
  cleanupShortcuts?.();
});
</script>

<template>
  <div id="app">
    <header id="topbar">
      <div class="topbar-left">
        <a class="brand" href="#overview" :aria-label="t('BUI Vue home', 'BUI Vue 首页')" @click.prevent="setPage('overview')">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="brand-name">BUI <em>Vue</em></span>
        </a>
        <span class="topbar-divider" aria-hidden="true"></span>
        <BuiMenuBar :menus="menuSpecs" />
      </div>
      <div class="topbar-right">
        <div class="lang-switch" role="group" :aria-label="t('Language', '语言')">
          <button
            id="lang-zh"
            class="lang-btn"
            :class="{ active: lang === 'zh' }"
            type="button"
            aria-label="中文"
            :aria-pressed="lang === 'zh'"
            @click="setLang('zh')"
          >
            中
          </button>
          <button
            id="lang-en"
            class="lang-btn"
            :class="{ active: lang === 'en' }"
            type="button"
            aria-label="English"
            :aria-pressed="lang === 'en'"
            @click="setLang('en')"
          >
            EN
          </button>
        </div>
        <span id="theme-label" class="topbar-theme-label">{{ themeLabel }}</span>
        <button class="icon-btn topbar-btn" type="button" data-tip="Search (F3)" :aria-label="t('Search', '搜索')" @click="openSearch">
          <BuiIcon name="search" :size="15" />
        </button>
        <button
          id="theme-toggle"
          class="icon-btn topbar-btn"
          type="button"
          :data-tip="themeTip"
          :aria-label="t('Toggle theme', '切换主题')"
          @click="toggleTheme"
        >
          <BuiIcon :name="state.theme === 'dark' ? 'moon' : 'sun'" :size="15" />
        </button>
      </div>
    </header>

    <div id="workspace">
      <nav id="sidebar" aria-label="Demo pages">
        <button
          v-for="d in pageDefs"
          :key="d.id"
          class="side-tab"
          :class="{ active: state.page === d.id }"
          type="button"
          :data-page="d.id"
          :data-tip="d.label"
          :aria-label="d.label"
          @click="setPage(d.id)"
        >
          <BuiIcon :name="d.icon" :size="17" />
        </button>
      </nav>

      <main id="content">
        <div id="editor-header">
          <span class="editor-icon"></span>
          <span id="editor-crumb">{{ activeDef.breadcrumb }}</span>
          <span class="editor-spacer"></span>
          <span class="editor-note">BUI Vue · {{ themeLabel }}</span>
        </div>
        <div id="page-scroll">
          <div id="page">
            <section
              v-for="d in pageDefs"
              :key="d.id"
              class="page"
              :class="{ active: state.page === d.id }"
              :data-page="d.id"
            >
              <component :is="d.component" />
            </section>
          </div>
        </div>
      </main>
    </div>

    <footer id="statusbar">
      <span class="status-hint"><BuiIcon name="info" :size="13" /></span>
      <span id="status-msg">Q: pie menu · right-click values · drag panel grips · Tab: next field</span>
      <span class="status-right">
        <span class="status-chip">BUI Vue</span>
        <span class="status-chip">Vue 3.5</span>
        <span class="status-chip">v1.0.0</span>
      </span>
    </footer>
  </div>
  <div id="tooltip"></div>
  <div id="layers"></div>
</template>
