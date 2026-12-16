<script setup lang="ts">
import { ref } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { shouldSuppressClick } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    iconName?: string;
    description?: string;
    enabled?: boolean;
    emboss?: boolean;
    active?: boolean;
  }>(),
  { iconName: "dot", description: "", enabled: true, emboss: false, active: false },
);

const emit = defineEmits<{ (e: "click", ev: MouseEvent): void }>();
const btnEl = ref<HTMLButtonElement | null>(null);

function onClick(e: MouseEvent) {
  if (!props.enabled || shouldSuppressClick(btnEl.value)) return;
  emit("click", e);
}
</script>

<template>
  <button
    ref="btnEl"
    class="icon-btn"
    :class="{ emboss, active }"
    type="button"
    :disabled="!enabled"
    :data-tip="description || null"
    :aria-label="description || iconName"
    @click="onClick"
  >
    <BuiIcon :name="iconName" :size="14" />
  </button>
</template>
