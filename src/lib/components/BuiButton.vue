<script setup lang="ts">
import { ref } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { shouldSuppressClick } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    label?: string;
    text?: string;
    iconName?: string | null;
    enabled?: boolean;
    primary?: boolean;
    description?: string;
    emboss?: boolean;
  }>(),
  {
    label: "",
    text: "",
    iconName: null,
    enabled: true,
    primary: false,
    description: "",
    emboss: true,
  },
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
    class="btn"
    :class="{ primary, flat: !emboss }"
    type="button"
    :disabled="!enabled"
    :data-tip="description || null"
    @click="onClick"
  >
    <BuiIcon v-if="iconName" :name="iconName" :size="14" />
    <span>{{ label || text }}</span>
  </button>
</template>
