<script setup lang="ts">
import { ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { setStatus, undoStack } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    modelValue?: string | null;
    items?: any[];
    label?: string;
    icons?: any[] | null;
    vertical?: boolean;
    labelAlign?: "left" | "right";
    description?: string;
  }>(),
  {
    modelValue: null,
    items: () => [],
    label: "",
    icons: null,
    vertical: false,
    labelAlign: "right",
    description: "",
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

function setCurrent(v: string, { record = false } = {}) {
  const old = current.value;
  current.value = v;
  if (record && old !== v) {
    undoStack.push({
      key: "enum-" + props.label,
      label: `Change ${props.label || "option"}`,
      undo: () => setCurrent(old),
      redo: () => setCurrent(v),
    });
    emit("update:modelValue", v);
    emit("change", v);
    setStatus(`${props.label || "Option"}: ${v}`);
  }
}

function pick(v: string) {
  if (current.value === v) return;
  setCurrent(v, { record: true });
}
</script>

<template>
  <div class="prop-row enum-control" :class="{ 'no-label': !label }" :data-tip="description || null">
    <div v-if="label" class="prop-label" :class="'align-' + labelAlign">{{ label }}</div>
    <div class="enum-row" :class="{ vertical }">
      <button
        v-for="(item, i) in items"
        :key="i"
        class="enum-item"
        :class="{ selected: itemLabel(item) === current }"
        type="button"
        :data-value="itemLabel(item)"
        @click="pick(itemLabel(item))"
      >
        <BuiIcon v-if="icons && icons[i]" :name="icons[i]" :size="14" />
        <span>{{ itemLabel(item) }}</span>
      </button>
    </div>
  </div>
</template>
