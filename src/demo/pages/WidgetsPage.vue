<script setup lang="ts">
import { reactive, ref } from "vue";
import BuiPanel from "@lib/components/BuiPanel.vue";
import BuiPanelGroup from "@lib/components/BuiPanelGroup.vue";
import BuiNumberField from "@lib/components/BuiNumberField.vue";
import BuiNumberSlider from "@lib/components/BuiNumberSlider.vue";
import BuiTextField from "@lib/components/BuiTextField.vue";
import BuiHotkeyField from "@lib/components/BuiHotkeyField.vue";
import BuiCheckbox from "@lib/components/BuiCheckbox.vue";
import BuiEnumRow from "@lib/components/BuiEnumRow.vue";
import BuiDropdown from "@lib/components/BuiDropdown.vue";
import BuiProgressBar from "@lib/components/BuiProgressBar.vue";
import BuiButton from "@lib/components/BuiButton.vue";
import BuiIconButton from "@lib/components/BuiIconButton.vue";
import BuiMenuButton from "@lib/components/BuiMenuButton.vue";
import BuiPopover from "@lib/components/BuiPopover.vue";
import BuiTabs from "@lib/components/BuiTabs.vue";
import BuiListView from "@lib/components/BuiListView.vue";
import BuiTreeView from "@lib/components/BuiTreeView.vue";
import BuiLabel from "@lib/components/BuiLabel.vue";
import { setStatus } from "@lib/core/runtime";

const size = ref(1.0);
const segments = ref(3);
const ior = ref(1.45);
const metallic = ref(0.0);
const roughness = ref(0.5);
const name = ref("Cube");
const search = ref("");
const hotkey = ref("F12");
const fonts = ref("//fonts/");

const smooth = ref(true);
const autoSmooth = ref(false);
const castShadow = ref(true);
const receiveShadow = ref(false);
const mode = ref("Object");
const emulate = ref("Off");
const hinting = ref("Auto");
const opacity = ref(0.8);

const listItems = ref(["Cube", "Camera", "Light", "Suzanne", "Plane", "Cylinder", "Empty", "Torus"]);
const listIcons = Array(8).fill("object");
const listIndex = ref(0);

function addListItem() {
  listItems.value = [...listItems.value, `Object.${String(listItems.value.length).padStart(3, "0")}`];
  setStatus(`Added item (${listItems.value.length})`);
}
function removeListItem() {
  if (listItems.value.length > 1) {
    listItems.value = listItems.value.slice(0, -1);
    setStatus(`Removed item (${listItems.value.length} left)`);
  }
}

const scene = {
  label: "Scene Collection",
  icon: "tree",
  expanded: true,
  children: [
    { label: "Camera", icon: "camera" },
    { label: "Light", icon: "render" },
    {
      label: "Props",
      icon: "folder",
      expanded: true,
      toggles: { hide: false, select: false, render: false },
      children: [
        {
          label: "Cube",
          icon: "object",
          expanded: true,
          children: [
            { label: "Cube Mesh", icon: "file" },
            { label: "Material", icon: "material" },
          ],
        },
        {
          label: "Suzanne",
          icon: "object",
          expanded: false,
          children: [{ label: "Suzanne Mesh", icon: "file" }],
        },
        { label: "Plane", icon: "object" },
      ],
    },
  ],
};
const treeNodes = [scene];

const addonFilter = ref("");
const addons = Array.from({ length: 24 }, (_, i) => `Add-on ${String(i).padStart(2, "0")}`);
const addonOn = reactive(Array.from({ length: 24 }, (_, i) => i % 3 === 0));

const pane = ref(0);
const showGizmos = ref(true);
const showOverlays = ref(true);
const popOpacity = ref(0.8);
</script>

<template>
  <div class="section-title">
    <span>Widgets</span>
    <small>Inputs, toggles, lists, trees, tabs and overlays — all built with BUI Vue components</small>
  </div>
  <BuiPanelGroup class="panel-stack">
    <BuiPanel panel-id="values" title="Values" icon-name="widgets">
      <BuiNumberField label="Size" v-model="size" :step="0.1" :integer="false" />
      <BuiNumberField label="Segments" v-model="segments" :min="0" :max="64" />
      <BuiNumberField label="IOR" v-model="ior" :min="1" :max="4" :step="0.01" :integer="false" />
      <BuiNumberSlider label="Metallic" v-model="metallic" :min="0" :max="1" :step="0.05" />
      <BuiNumberSlider label="Roughness" v-model="roughness" :min="0" :max="1" :step="0.05" />
      <BuiTextField label="Name" v-model="name" live @change="(v: string) => setStatus('Name: ' + v)" />
      <BuiTextField
        label="Search"
        v-model="search"
        icon="search"
        placeholder="Search components"
        @change="(v: string) => setStatus('Search: ' + v)"
      />
      <BuiHotkeyField label="Render" v-model="hotkey" @change="(v: string) => setStatus('Hotkey: ' + v)" />
      <BuiTextField label="Fonts" v-model="fonts" icon="folder" />
    </BuiPanel>

    <BuiPanel panel-id="toggles" title="Toggles & Choices">
      <div class="paint-scope checkbox-column">
        <BuiCheckbox label="Smooth" v-model="smooth" />
        <BuiCheckbox label="Auto Smooth" v-model="autoSmooth" />
        <BuiCheckbox label="Cast Shadow" v-model="castShadow" />
        <BuiCheckbox label="Receive Shadow" v-model="receiveShadow" />
      </div>
      <BuiEnumRow label="Mode" :items="['Object', 'Edit', 'Sculpt']" v-model="mode" @change="(v: string) => setStatus('Mode: ' + v)" />
      <BuiEnumRow label="Emulate" :items="['Off', '3 Button', 'Numpad']" vertical v-model="emulate" />
      <BuiDropdown label="Hinting" :items="['Auto', 'None', 'Slight', 'Full']" v-model="hinting" @change="(v: string) => setStatus('Hinting: ' + v)" />
      <BuiNumberSlider label="Opacity" v-model="opacity" :min="0" :max="1" :step="0.05" />
      <BuiProgressBar :model-value="0.25" text="Rendering 25%" />
      <div class="button-row">
        <BuiButton label="Save Preferences" icon-name="file" @click="setStatus('Preferences saved')" />
        <BuiButton label="Disabled" :enabled="false" />
        <BuiIconButton icon-name="play" description="Play" @click="setStatus('Playing')" />
        <BuiMenuButton label="Options" :items="['Frame All', 'Frame Selected', 'Toggle Overlays']" />
      </div>
    </BuiPanel>

    <BuiPanel panel-id="list-view" title="List View">
      <BuiListView
        :items="listItems"
        :rows="5"
        :icons="listIcons"
        v-model="listIndex"
        description="Double-click an item to rename"
        @change="(i: number) => setStatus(`List item ${i + 1}: ${listItems[i]}`)"
        @rename="(i: number, n: string) => setStatus(`Renamed item ${i + 1} to ${n}`)"
      />
      <div class="button-row">
        <BuiIconButton icon-name="plus" :emboss="true" description="Add item" @click="addListItem" />
        <BuiIconButton icon-name="minus" :emboss="true" description="Remove item" @click="removeListItem" />
        <BuiLabel text="Double-click to rename · wheel scrolls" color="var(--text-dim)" />
      </div>
    </BuiPanel>

    <BuiPanel panel-id="outliner" title="Outliner (Tree View)" icon-name="tree">
      <BuiTreeView
        :nodes="treeNodes"
        :rows="8"
        :columns="['hide', 'select', 'render']"
        @change="(node: any) => setStatus('Selected ' + node.label)"
        @toggle="(node: any, col: string, on: boolean) => setStatus(`${node.label}: ${col} ${on ? 'on' : 'off'}`)"
      />
    </BuiPanel>

    <BuiPanel panel-id="layout" title="Tabs, Popover & Scroll">
      <BuiPopover label="Viewport Options" icon-name="gear">
        <BuiCheckbox label="Show Gizmos" v-model="showGizmos" />
        <BuiCheckbox label="Show Overlays" v-model="showOverlays" />
        <BuiNumberSlider label="Opacity" v-model="popOpacity" :min="0" :max="1" :step="0.05" />
      </BuiPopover>
      <BuiTabs
        v-model="pane"
        :tabs="[
          { key: 'resolution', label: 'Resolution' },
          { key: 'text', label: 'Text' },
        ]"
      >
        <template #resolution>
          <div class="tabs-pad">
            <BuiNumberSlider label="Scale" :model-value="1.0" :min="0.5" :max="2" :step="0.05" />
          </div>
        </template>
        <template #text>
          <div class="tabs-pad">
            <BuiDropdown label="Hinting" :items="['Auto', 'None', 'Slight', 'Full']" model-value="Auto" />
          </div>
        </template>
      </BuiTabs>
      <BuiTextField v-model="addonFilter" live hide-label placeholder="Filter add-ons" />
      <div class="scroll-view paint-scope">
        <BuiCheckbox
          v-for="(name, i) in addons"
          :key="name"
          v-show="name.toLowerCase().includes(addonFilter.toLowerCase())"
          v-model="addonOn[i]"
          :label="name"
        />
      </div>
    </BuiPanel>
  </BuiPanelGroup>
</template>
