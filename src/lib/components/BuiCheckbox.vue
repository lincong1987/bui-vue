<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { beginPaint, registerBox, unregisterBox } from "../core/checkboxPaint";
import { setStatus, undoStack } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    label?: string;
    description?: string;
    header?: boolean;
    toggle?: boolean;
    iconOn?: string | null;
    iconOff?: string | null;
  }>(),
  {
    modelValue: false,
    label: "",
    description: "",
    header: false,
    toggle: false,
    iconOn: null,
    iconOff: null,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: boolean): void;
  (e: "change", v: boolean): void;
}>();

const current = ref(Boolean(props.modelValue));
const rootEl = ref<HTMLElement | null>(null);
let uid = Math.random().toString(36).slice(2);

watch(
  () => props.modelValue,
  (v) => {
    current.value = Boolean(v);
  },
);

function setValue(v: boolean, { recordUndo = false, silent = false } = {}) {
  const next = Boolean(v);
  if (next === current.value) return;
  const old = current.value;
  current.value = next;
  if (recordUndo) {
    undoStack.push({
      key: "cb-" + uid,
      label: "Toggle " + (props.label || "checkbox"),
      undo: () => setValue(old),
      redo: () => setValue(next),
    });
  }
  if (!silent) {
    emit("update:modelValue", next);
    emit("change", next);
  }
}

const api = {
  get el() {
    return rootEl.value;
  },
  getValue: () => current.value,
  setValue,
  get label() {
    return props.label;
  },
};

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  const scope = rootEl.value?.closest(".paint-scope") || document.body;
  beginPaint(scope, api);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    e.stopPropagation();
    setValue(!current.value, { recordUndo: true });
  }
}

onMounted(() => {
  if (rootEl.value) {
    (rootEl.value as any).__checkbox = api;
    registerBox(rootEl.value, api);
  }
});
onBeforeUnmount(() => {
  if (rootEl.value) unregisterBox(rootEl.value);
});
defineExpose(api);
</script>

<template>
  <div
    ref="rootEl"
    class="checkbox-widget"
    :class="{ checked: current, 'header-checkbox': header, 'toggle-widget': toggle }"
    tabindex="0"
    :data-tip="description || null"
    @pointerdown="onPointerDown"
    @keydown="onKeyDown"
  >
    <span class="cb-hit">
      <span class="cb-box"><BuiIcon name="check" :size="12" /></span>
      <span v-if="toggle && (iconOn || iconOff)" class="toggle-icon">
        <BuiIcon :name="current ? iconOn || iconOff || 'eye' : iconOff || iconOn || 'eye'" :size="14" />
      </span>
    </span>
    <span v-if="label" class="cb-label">{{ label }}</span>
  </div>
</template>
