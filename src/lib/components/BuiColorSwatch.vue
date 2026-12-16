<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { openColorPicker } from "../core/colorpicker";
import { shouldSuppressClick } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    modelValue?: number[];
    label?: string;
    description?: string;
    picker?: "circle" | "square";
    alpha?: boolean;
    labelAlign?: "left" | "right";
  }>(),
  {
    modelValue: () => [0.8, 0.2, 0.15, 1],
    label: "",
    description: "",
    picker: "circle",
    alpha: true,
    labelAlign: "right",
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: number[]): void;
  (e: "change", v: number[]): void;
}>();

const current = ref<number[]>([...props.modelValue]);
watch(
  () => props.modelValue,
  (v) => {
    current.value = [...v];
  },
  { deep: true },
);

const bgStyle = computed(() => {
  const [r, g, b, a] = current.value;
  return `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${props.alpha ? a : 1})`;
});

const btnEl = ref<HTMLElement | null>(null);

function onClick() {
  const btn = btnEl.value;
  if (!btn || shouldSuppressClick(btn)) return;
  openColorPicker({
    anchor: btn,
    value: current.value.slice(),
    alpha: props.alpha,
    onChange: (v: number[]) => {
      current.value = v.slice();
      emit("update:modelValue", current.value.slice());
      emit("change", current.value.slice());
    },
  });
}
</script>

<template>
  <div class="prop-row swatch-control" :class="{ 'no-label': !label }" :data-tip="description || null">
    <div v-if="label" class="prop-label" :class="'align-' + labelAlign">{{ label }}</div>
    <button ref="btnEl" class="color-swatch" type="button" @click="onClick">
      <span class="swatch-fill" :style="{ background: bgStyle }"></span>
    </button>
  </div>
</template>
