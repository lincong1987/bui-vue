<script setup lang="ts">
import { ref } from "vue";
import BuiPanelGroup from "@lib/components/BuiPanelGroup.vue";
import BuiButton from "@lib/components/BuiButton.vue";
import BuiIconButton from "@lib/components/BuiIconButton.vue";
import ModifierPanel from "./ModifierPanel.vue";
import { openMenu } from "@lib/core/menu";
import { setStatus } from "@lib/core/runtime";
import { MODIFIER_MENU } from "../demo-menus";

const modifiers = ref([
  { id: "m1", kind: "Subdivision" },
  { id: "m2", kind: "Bevel" },
  { id: "m3", kind: "Array" },
]);
let seq = 3;

function openAddMenu(e: MouseEvent) {
  const btn = e.currentTarget as HTMLElement;
  const rect = btn.getBoundingClientRect();
  openMenu({
    anchor: btn,
    x: rect.left,
    y: rect.bottom + 2,
    width: rect.width,
    items: MODIFIER_MENU.map((m) => ({ label: m, icon: "modifier" })),
    onPick: (leaf: any) => {
      const raw = leaf.label || leaf.__searchText || "Bevel";
      const kind = raw.startsWith("Subdivision") ? "Subdivision" : raw;
      const panel = { id: `m${++seq}`, kind };
      modifiers.value.push(panel);
      setStatus(`Added ${leaf.label || raw} modifier (${modifiers.value.length} total)`);
    },
  });
}

function openOptions(e: MouseEvent) {
  const btn = e.currentTarget as HTMLElement;
  const rect = btn.getBoundingClientRect();
  openMenu({
    anchor: btn,
    x: rect.right - 190,
    y: rect.bottom + 2,
    width: 190,
    items: [
      { label: "Copy all modifiers", shortcut: "Shift Ctrl C" },
      { label: "Apply all", shortcut: "Ctrl A" },
      { label: "Remove all", shortcut: "Shift X" },
    ],
    onPick: (leaf: any) => setStatus(leaf.label),
  });
}
</script>

<template>
  <div class="section-title">
    <span>Modifiers</span>
    <small>Stack, collapse and reorder panels — add modifiers from a searchable menu</small>
  </div>
  <div class="modifier-top">
    <BuiButton label="Add Modifier" icon-name="plus" style="flex: 1" @click="openAddMenu" />
    <BuiIconButton icon-name="gear" description="Modifier options" @click="openOptions" />
  </div>
  <BuiPanelGroup class="panel-stack modifier-list" id="modifier-panels">
    <ModifierPanel v-for="m in modifiers" :key="m.id" :panel-id="m.id" :kind="m.kind" />
  </BuiPanelGroup>
  <div class="modifier-footer">
    <BuiButton label="Apply All" @click="setStatus(`Applied ${modifiers.length} modifiers`)" />
    <BuiButton label="Copy to Selected" @click="setStatus('Copied modifier stack to selected')" />
  </div>
</template>
