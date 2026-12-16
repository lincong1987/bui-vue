<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { setStatus } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    tabs?: any[];
    modelValue?: number;
  }>(),
  { tabs: () => [], modelValue: 0 },
);

const emit = defineEmits<{
  (e: "update:modelValue", i: number): void;
  (e: "change", label: string, i: number): void;
}>();

const normTabs = computed(() =>
  props.tabs.map((t, i) => (typeof t === "string" ? { key: String(i), label: t } : { key: t.key ?? String(i), label: t.label })),
);
const active = ref(props.modelValue ?? 0);
watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined) active.value = v;
  },
);

function select(i: number) {
  active.value = i;
  const label = normTabs.value[i]?.label ?? "";
  emit("update:modelValue", i);
  emit("change", label, i);
  setStatus(`Tab: ${label}`);
}
</script>

<template>
  <div class="tabs-box">
    <div class="tabs-bar">
      <button
        v-for="(t, i) in normTabs"
        :key="t.key"
        class="tab-btn"
        :class="{ active: i === active }"
        type="button"
        @click="select(i)"
      >
        {{ t.label }}
      </button>
    </div>
    <div class="tabs-content">
      <template v-for="(t, i) in normTabs" :key="t.key">
        <slot v-if="i === active" :name="t.key" />
      </template>
    </div>
  </div>
</template>
