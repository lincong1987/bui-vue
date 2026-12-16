<script setup lang="ts">
import { computed } from "vue";
import { svgHtml } from "../core/icons";

const props = withDefaults(defineProps<{ name?: string; size?: number; class?: string }>(), {
  name: "dot",
  size: 16,
  class: "",
});

const paths = computed(() => svgHtml(props.name));
</script>

<template>
  <svg
    viewBox="0 0 16 16"
    :width="size"
    :height="size"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    :class="['ico', props.class]"
    v-html="paths"
  ></svg>
</template>
