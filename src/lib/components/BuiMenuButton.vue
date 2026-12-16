<script setup lang="ts">
import { ref } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { openMenu } from "../core/menu";
import { setStatus, shouldSuppressClick } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    label?: string;
    items?: any[];
    iconName?: string | null;
    description?: string;
    width?: number;
  }>(),
  { label: "", items: () => [], iconName: null, description: "", width: 180 },
);

const btnEl = ref<HTMLElement | null>(null);

function onClick() {
  const btn = btnEl.value;
  if (!btn || shouldSuppressClick(btn)) return;
  const rect = btn.getBoundingClientRect();
  openMenu({
    anchor: btn,
    x: rect.left,
    y: rect.bottom + 2,
    width: Math.max(rect.width, props.width),
    items: props.items.map((it) => (typeof it === "string" ? { label: it } : it)),
    onPick: (leaf: any) => {
      if (typeof leaf.action === "function") leaf.action();
      setStatus(leaf.label);
    },
  });
}
</script>

<template>
  <button ref="btnEl" class="widget-btn menu-button" type="button" :data-tip="description || null" @click="onClick">
    <BuiIcon v-if="iconName" :name="iconName" :size="14" />
    <span>{{ label }}</span>
    <BuiIcon name="chevronDown" :size="11" />
  </button>
</template>
