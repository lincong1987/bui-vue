<script setup lang="ts">
import { reactive, ref } from "vue";
import BuiMenuBar from "@lib/components/BuiMenuBar.vue";
import BuiButton from "@lib/components/BuiButton.vue";
import BuiTextField from "@lib/components/BuiTextField.vue";
import BuiDropdown from "@lib/components/BuiDropdown.vue";
import BuiNumberField from "@lib/components/BuiNumberField.vue";
import BuiNumberSlider from "@lib/components/BuiNumberSlider.vue";
import BuiCheckbox from "@lib/components/BuiCheckbox.vue";
import { h, openDialog, setStatus, undoStack } from "@lib/core/runtime";

const activeTab = ref("items");
const tabDefs = [
  { id: "items", label: "Items" },
  { id: "notes", label: "Notes" },
  { id: "preview", label: "Preview" },
];

const form = reactive({
  name: "Cube",
  kind: "Mesh",
  count: 1,
  scale: 40,
  visible: true,
});

const rows = reactive([
  { name: "Cube", kind: "Mesh", count: "2" },
  { name: "Sun", kind: "Light", count: "1" },
  { name: "Cam", kind: "Camera", count: "1" },
]);

function selectTab(id: string) {
  activeTab.value = id;
  setStatus(`Form tab: ${id}`);
}

function addRow() {
  rows.push({
    name: form.name || "Item",
    kind: form.kind,
    count: String(form.count),
  });
  setStatus(`Added ${form.name || "Item"} (${form.kind})`);
}

function openAbout() {
  openDialog({
    title: "About",
    body: h("p", {}, "A compact desktop form built with BUI Vue components."),
    buttons: [{ label: "OK", primary: true }],
  });
}

const formMenus = [
  {
    label: "File",
    items: [
      { label: "New", shortcut: "Ctrl N", action: () => setStatus("New file") },
      { label: "Open...", shortcut: "Ctrl O", action: () => setStatus("Open file") },
      "-",
      { label: "Quit", action: () => setStatus("Quit (demo)") },
    ],
  },
  {
    label: "Edit",
    items: [
      { label: "Undo", shortcut: "Ctrl Z", action: () => undoStack.undo() },
      { label: "Redo", shortcut: "Shift Ctrl Z", action: () => undoStack.redo() },
    ],
  },
];
</script>

<template>
  <div class="section-title">
    <span>Form</span>
    <small>A compact desktop-style form assembled from BUI Vue inputs, a menubar, tabs and a modal dialog</small>
  </div>
  <div class="classic-layout">
    <div class="classic-app">
      <BuiMenuBar class="classic-menubar" :menus="formMenus" />
      <div class="classic-tab-bar">
        <button
          v-for="tab in tabDefs"
          :key="tab.id"
          class="classic-tab-btn"
          :class="{ active: activeTab === tab.id }"
          type="button"
          :data-tab="tab.id"
          @click="selectTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="classic-tab-pages">
        <div id="form-page-items" class="classic-tab-page" :class="{ active: activeTab === 'items' }">
          <fieldset class="classic-frame">
            <legend>New item</legend>
            <div class="classic-form">
              <label>Name</label>
              <BuiTextField v-model="form.name" live hide-label />
              <label>Kind</label>
              <BuiDropdown v-model="form.kind" :items="['Mesh', 'Light', 'Camera']" />
              <label>Count</label>
              <BuiNumberField v-model="form.count" hide-label :min="1" :max="99" />
              <label>Scale</label>
              <BuiNumberSlider v-model="form.scale" hide-label :min="0" :max="100" :step="1" :integer="true" />
              <span></span>
              <BuiCheckbox label="Visible" v-model="form.visible" />
            </div>
            <div class="classic-table">
              <div class="classic-table-head">
                <span class="classic-col name">Name</span>
                <span class="classic-col kind">Kind</span>
                <span class="classic-col count">Count</span>
              </div>
              <div id="form-table-body" class="classic-table-body">
                <div v-for="(r, i) in rows" :key="i" class="classic-table-row">
                  <span class="classic-col name">{{ r.name }}</span>
                  <span class="classic-col kind">{{ r.kind }}</span>
                  <span class="classic-col count">{{ r.count }}</span>
                </div>
              </div>
              <div class="classic-fill"></div>
            </div>
            <div class="classic-buttons">
              <BuiButton label="Add" @click="addRow" />
              <BuiButton label="About" @click="openAbout" />
            </div>
          </fieldset>
        </div>

        <div id="form-page-notes" class="classic-tab-page" :class="{ active: activeTab === 'notes' }">
          <div class="classic-notes">
            <span class="todo">TODO: </span>
            <span>light the scene and save the file before rendering.</span>
          </div>
        </div>

        <div id="form-page-preview" class="classic-tab-page" :class="{ active: activeTab === 'preview' }">
          <div class="classic-canvas">
            <svg viewBox="0 0 300 180" width="100%" height="100%">
              <rect x="20" y="20" width="100" height="60" fill="#4772b3" />
              <ellipse cx="190" cy="70" rx="40" ry="40" fill="#e6a23c" />
              <line x1="20" y1="150" x2="280" y2="120" stroke="#e6e6e6" stroke-width="2" />
              <polygon points="280,120 269,117 271,128" fill="#e6e6e6" />
              <text x="70" y="55" text-anchor="middle" fill="#ffffff" font-size="13">preview</text>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <div class="classic-side">
      <div class="note-card">
        <h4>Built from components</h4>
        <p>
          This compact desktop-style window is assembled from BUI Vue parts: <code>BuiMenuBar</code>, <code>BuiTextField</code>,
          <code>BuiDropdown</code>, <code>BuiNumberField</code>, <code>BuiNumberSlider</code>, <code>BuiCheckbox</code>,
          <code>BuiButton</code> and a modal dialog from <code>openDialog()</code>.
        </p>
        <p>
          Switch tabs, add rows, edit the form and open the About dialog — every control follows the same theme, undo and
          keyboard rules as the rest of the workbench.
        </p>
      </div>
      <div class="note-card">
        <h4>Try the interactions</h4>
        <p>
          Drag the Count field to scrub, click its edge arrows to step by one, or Tab through the form. Right-click a
          number field for copy, paste and reset actions.
        </p>
      </div>
    </div>
  </div>
</template>
