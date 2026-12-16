<script setup lang="ts">
import BuiIcon from "./BuiIcon.vue";

const props = withDefaults(
  defineProps<{
    text?: string;
    label?: string;
    iconName?: string | null;
    align?: "left" | "center" | "right";
    color?: string | null;
    bold?: boolean;
  }>(),
  { text: "", label: "", iconName: null, align: "left", color: null, bold: false },
);
</script>

<template>
  <div class="label-text" :class="[`align-${align}`, { bold }]" :style="color ? { color } : undefined">
    <BuiIcon v-if="iconName" :name="iconName" :size="14" />
    <span>{{ label || text }}</span>
  </div>
</template>
