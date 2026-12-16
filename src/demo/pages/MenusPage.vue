<script setup lang="ts">
import { inject, ref, watch } from "vue";
import BuiPanel from "@lib/components/BuiPanel.vue";
import BuiPanelGroup from "@lib/components/BuiPanelGroup.vue";
import BuiTextField from "@lib/components/BuiTextField.vue";
import BuiButton from "@lib/components/BuiButton.vue";
import BuiIcon from "@lib/components/BuiIcon.vue";
import BuiMenuBar from "@lib/components/BuiMenuBar.vue";
import BuiNumberField from "@lib/components/BuiNumberField.vue";
import { StringSearch } from "@lib/core/search";
import { translateString } from "../../i18n/zh";
import { openPieMenu } from "@lib/core/menu";
import { setStatus } from "@lib/core/runtime";
import { PIE_ITEMS, SEARCH_CATALOG } from "../demo-menus";

const ctx = inject<any>("demoCtx", null);

const groups = ["File", "Edit", "View", "Add", "Object", "Window", "Help"];
const leafItems: any[] = [];
for (const g of groups) {
  for (const item of SEARCH_CATALOG.filter((c) => c.group === g)) leafItems.push(item);
}

const query = ref("ad cu");
const results = ref<any[]>([]);
const recents = ref<string[]>([]);
const recent = new Map<string, number>();
let clock = 0;

function searchTextFor(item: any): string {
  const alias = translateString(item.label, "zh");
  const group = translateString(item.group || "", "zh");
  const terms = [item.label];
  if (alias && alias !== item.label) terms.push(alias);
  if (group && group !== item.group) terms.push(group);
  return terms.join(" ");
}

function runSearch(q: string) {
  const s = new StringSearch({ main: "last", recentCache: recent as any });
  for (const item of leafItems) s.add(searchTextFor(item), item, 0);
  return s.query(q);
}

function paintResults() {
  results.value = runSearch(query.value).slice(0, 10);
}
watch(query, () => paintResults());
paintResults();

const presets = ["ad cu", "ss", "cylnder", "zzzz", "s"].map((q) => ({ q, label: `"${q}"` }));

function setQuery(q: string) {
  query.value = q;
  paintResults();
  setStatus(`Search query: ${q}`);
}

function pickItem(item: any) {
  clock += 1;
  recent.set(searchTextFor(item), clock);
  recents.value = [item.label, ...recents.value];
  setStatus(`Picked: ${item.label}`);
  paintResults();
}

const miniMenus = [
  {
    label: "Add",
    items: SEARCH_CATALOG.filter((c) => c.group === "Add").map((c) => ({
      label: c.label,
      icon: "plus",
      shortcut: c.shortcut,
      action: () => setStatus("Add menu: " + c.label),
    })),
  },
  {
    label: "Object",
    items: [
      ...SEARCH_CATALOG.filter((c) => c.group === "Object" && c.label !== "Set Origin").map((c) => ({
        label: c.label,
        shortcut: c.shortcut,
        action: () => setStatus("Object menu: " + c.label),
      })),
      "-",
      {
        label: "Set Origin",
        submenu: [{ label: "Origin to Geometry" }, { label: "Origin to 3D Cursor" }, { label: "Origin to Center of Mass" }],
      },
    ],
  },
  {
    label: "View",
    items: [
      { label: "Frame Selected", shortcut: "Numpad ." },
      { label: "Frame All", shortcut: "Home" },
      "-",
      { label: "Toggle Theme", action: () => ctx?.toggleTheme?.() },
    ],
  },
];

function openPieButton() {
  openPieMenu({
    title: "Mode",
    items: PIE_ITEMS as any,
    onPick: (item: any) => setStatus(`Pie picked: ${item.label}`),
  });
}
</script>

<template>
  <div class="section-title">
    <span>Menus &amp; Search</span>
    <small>Search-as-you-type menus, pie menus and context menus</small>
  </div>
  <BuiPanelGroup class="panel-stack">
    <BuiPanel panel-id="fuzzy-search" title="Fuzzy search" icon-name="search">
      <p class="hint-text">
        Blender-style fuzzy menus: word prefixes, word initials, Damerau-Levenshtein typos, and recent picks first for
        one-character queries.
      </p>
      <BuiTextField v-model="query" live hide-label placeholder="Type an operator name — try 'ad cu'" />
      <div class="preset-row">
        <BuiButton v-for="p in presets" :key="p.q" :label="p.label" @click="setQuery(p.q)" />
      </div>
      <div class="search-results" id="search-demo-results">
        <template v-if="results.length">
          <button
            v-for="entry in results"
            :key="entry.data.label"
            class="search-row"
            type="button"
            :data-label="entry.data.label"
            @click="pickItem(entry.data)"
          >
            <BuiIcon name="search" :size="13" />
            <span class="search-row-label">{{ entry.data.label }}</span>
            <span v-if="entry.data.shortcut" class="search-row-shortcut">{{ entry.data.shortcut }}</span>
          </button>
        </template>
        <div v-else class="search-empty">{{ query ? "No results" : "Type to search" }}</div>
      </div>
      <div class="search-recent" id="search-demo-recent">
        {{ recents.length ? "Recent picks: " + recents.slice(0, 5).join(", ") : "Recent picks: (none)" }}
      </div>
    </BuiPanel>

    <BuiPanel panel-id="menu-bar" title="Menu bar" icon-name="menu">
      <p class="hint-text">
        Open a menu and type to search it — e.g. open Object, type “cylnder”, press Enter. Right-click values and drag
        panel grips follow the same interaction model as the rest of the workbench.
      </p>
      <div class="embedded-menubar"><BuiMenuBar :menus="miniMenus" /></div>
    </BuiPanel>

    <BuiPanel panel-id="pie-menu" title="Pie menu" icon-name="dot">
      <p class="hint-text">
        Press and hold Q anywhere (or use the button). Move toward a sector, release Q to pick. Number keys 1–8 pick too. “More” opens a sub-pie.
      </p>
      <div class="button-row">
        <BuiButton label="Open Pie Menu" icon-name="dot" :primary="true" @click="openPieButton" />
      </div>
    </BuiPanel>

    <BuiPanel panel-id="context-menu" title="Context menus">
      <p class="hint-text">
        Right-click any number field (try the one below) for Copy Value, Paste Value and Reset to Default Value.
      </p>
      <BuiNumberField label="N" :model-value="2.0" :default-value="1.0" :step="0.1" :integer="false" />
    </BuiPanel>
  </BuiPanelGroup>
</template>
