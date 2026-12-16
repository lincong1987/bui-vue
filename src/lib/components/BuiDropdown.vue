<script setup lang="ts">
import { ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { openMenu } from "../core/menu";
import { setStatus, shouldSuppressClick, undoStack } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    modelValue?: string | null;
    items?: any[];
    label?: string;
    icons?: any[] | null;
    description?: string;
    labelAlign?: "left" | "right";
  }>(),
  {
    modelValue: null,
    items: () => [],
    label: "",
    icons: null,
    description: "",
    labelAlign: "right",
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
  (e: "change", v: string): void;
}>();

function itemLabel(it: any): string {
  return typeof it === "string" ? it : it.label;
}
const current = ref(props.modelValue ?? (props.items.length ? itemLabel(props.items[0]) : ""));
watch(
  () => props.modelValue,
  (v) => {
    if (v !== null && v !== undefined) current.value = v;
  },
);

const btnEl = ref<HTMLElement | null>(null);

function setCurrent(v: string, { record = false } = {}) {
  const old = current.value;
  current.value = v;
  if (record && old !== v) {
    undoStack.push({
      key: "dd-" + props.label,
      label: `Change ${props.label || "option"}`,
      undo: () => setCurrent(old),
      redo: () => setCurrent(v),
    });
    emit("update:modelValue", v);
    emit("change", v);
    setStatus(`${props.label || "Option"}: ${v}`);
  }
}

function onClick(e: MouseEvent) {
  const btn = btnEl.value;
  if (!btn || shouldSuppressClick(btn)) return;
  const rect = btn.getBoundingClientRect();
  openMenu({
    anchor: btn,
    x: rect.left,
    y: rect.bottom + 2,
    width: Math.max(rect.width, 160),
    items: props.items.map((it, i) => ({
      label: itemLabel(it),
      icon: props.icons?.[i] || null,
      checked: itemLabel(it) === current.value,
    })),
    onPick: (_leaf: any, index: number) => {
      const it = props.items[index];
      if (it !== undefined) setCurrent(itemLabel(it), { record: true });
    },
  });
}
</script>

<template>
  <div class="prop-row dropdown-control" :class="{ 'no-label': !label }" :data-tip="description || null">
    <div v-if="label" class="prop-label" :class="'align-' + labelAlign">{{ label }}</div>
    <button ref="btnEl" class="widget-btn dropdown-btn" type="button" @click="onClick">
      <span class="dd-text">{{ current }}</span>
      <BuiIcon name="chevronDown" :size="12" class="dd-chevron" />
    </button>
  </div>
</template>
