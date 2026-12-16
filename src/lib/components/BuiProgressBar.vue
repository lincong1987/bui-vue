<script setup lang="ts">
import { computed } from "vue";
import { clamp } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    text?: string | null;
  }>(),
  { modelValue: 0, text: null },
);

const pct = computed(() => clamp(props.modelValue, 0, 1) * 100);
const label = computed(() => props.text ?? `${Math.round(pct.value)}%`);
</script>

<template>
  <div class="progress-bar">
    <div class="progress-fill" :style="{ width: pct + '%' }"></div>
    <span class="progress-text">{{ label }}</span>
  </div>
</template>
