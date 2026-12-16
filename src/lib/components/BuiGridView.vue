<script setup lang="ts">
import { ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { setStatus } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    items?: any[];
    columns?: number;
    modelValue?: number | null;
    description?: string;
  }>(),
  { items: () => [], columns: 4, modelValue: null, description: "" },
);
const emit = defineEmits<{
  (e: "update:modelValue", i: number): void;
  (e: "activate", i: number): void;
}>();

const current = ref<number | null>(props.modelValue);
watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined) current.value = v;
  },
);

function swatchStyle(swatch: any) {
  if (!Array.isArray(swatch)) return null;
  const [r, g, b, a = 1] = swatch;
  return { background: `rgba(${r * 255},${g * 255},${b * 255},${a})` };
}

function pick(i: number) {
  current.value = i;
  emit("update:modelValue", i);
  emit("activate", i);
  setStatus(`Material: ${props.items[i]?.[0]}`);
}
</script>

<template>
  <div class="grid-view" :style="{ gridTemplateColumns: `repeat(${columns}, 1fr)` }" :data-tip="description || null">
    <button
      v-for="(item, i) in items"
      :key="i"
      class="grid-tile"
      :class="{ selected: i === current }"
      type="button"
      @click="pick(i)"
    >
      <div v-if="Array.isArray(item[1])" class="grid-swatch" :style="swatchStyle(item[1])"></div>
      <div v-else class="grid-swatch icon"><BuiIcon :name="item[1] === 'WORLD' ? 'render' : 'dot'" :size="22" /></div>
      <span class="grid-name">{{ item[0] }}</span>
    </button>
  </div>
</template>
