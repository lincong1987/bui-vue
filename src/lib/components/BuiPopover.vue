<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { layerRoot, layers, removeLayer, shouldSuppressClick } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    label?: string;
    iconName?: string | null;
    description?: string;
    width?: number;
  }>(),
  { label: "", iconName: null, description: "", width: 260 },
);

const btnEl = ref<HTMLElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);
const open = ref(false);
const panelStyle = ref<Record<string, string>>({ left: "-9999px", top: "-9999px" });
let layer: any = null;

// Make sure the shared layer host exists before Teleport mounts the panel.
layerRoot();

function position() {
  const btn = btnEl.value;
  const panel = panelEl.value;
  if (!btn || !panel) return;
  const rect = btn.getBoundingClientRect();
  const pr = panel.getBoundingClientRect();
  let x = rect.left;
  let y = rect.bottom + 4;
  if (x + pr.width > window.innerWidth - 6) x = Math.max(6, window.innerWidth - pr.width - 6);
  if (y + pr.height > window.innerHeight - 6) y = Math.max(6, rect.top - pr.height - 4);
  panelStyle.value = { left: `${x}px`, top: `${y}px`, width: `${props.width}px` };
}

function close() {
  if (layer) {
    const l = layer;
    layer = null;
    removeLayer(l);
  } else {
    open.value = false;
  }
}

function openPanel() {
  if (open.value) return;
  panelStyle.value = { left: "-9999px", top: "-9999px", width: `${props.width}px` };
  open.value = true;
  nextTick(() => {
    if (!panelEl.value || layer) return;
    layer = {
      el: panelEl.value,
      anchor: btnEl.value,
      dismissable: true,
      keepEl: true,
      onClose: () => {
        layer = null;
        open.value = false;
      },
    };
    layers.push(layer);
    position();
  });
}

function onClick() {
  const btn = btnEl.value;
  if (btn && shouldSuppressClick(btn)) return;
  if (open.value) close();
  else openPanel();
}

onBeforeUnmount(() => {
  if (layer) {
    const i = layers.indexOf(layer);
    if (i >= 0) layers.splice(i, 1);
    layer = null;
  }
});
defineExpose({ close });
</script>

<template>
  <button ref="btnEl" class="widget-btn popover-btn" type="button" :data-tip="description || null" @click="onClick">
    <BuiIcon v-if="iconName" :name="iconName" :size="14" />
    <span>{{ label }}</span>
    <BuiIcon name="chevronDown" :size="11" />
  </button>
  <Teleport to="#layers">
    <div v-if="open" ref="panelEl" class="popover-panel" :style="panelStyle" @pointerdown.stop>
      <slot />
    </div>
  </Teleport>
</template>
