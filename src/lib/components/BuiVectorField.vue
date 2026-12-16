<script setup lang="ts">
import { provide, ref, watch } from "vue";
import BuiNumberField from "./BuiNumberField.vue";
import { VECTOR_GROUP_KEY } from "../core/groups";

const props = withDefaults(
  defineProps<{
    modelValue: number[];
    label?: string;
    axes?: string;
    suffix?: string;
    step?: number | null;
    min?: number | null;
    max?: number | null;
    precision?: number;
    integer?: boolean | null;
    description?: string;
    scrubScale?: number;
  }>(),
  {
    label: "",
    axes: "XYZ",
    suffix: "",
    step: null,
    min: null,
    max: null,
    precision: 3,
    integer: null,
    description: "",
    scrubScale: 10,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: number[]): void;
  (e: "change", v: number[]): void;
}>();

const vals = ref<number[]>([...props.modelValue]);
watch(
  () => props.modelValue,
  (nv) => {
    vals.value = [...nv];
  },
  { deep: true },
);

const apis = new Map<number, any>();
const group = {
  register: (index: number, api: any) => apis.set(index, api),
  unregister: (index: number) => apis.delete(index),
  getApis: () => [...apis.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]),
  getValues: () => [...apis.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1].getValue()),
  setValues: (newVals: number[]) => {
    newVals.forEach((v, i) => apis.get(i)?._applyValue(v));
  },
};
provide(VECTOR_GROUP_KEY, group);

function onChildUpdate(i: number, v: number) {
  vals.value[i] = v;
  emit("update:modelValue", [...vals.value]);
}
function onChildChange() {
  emit("change", [...vals.value]);
}
</script>

<template>
  <div class="vector-field" :data-tip="description || null">
    <div v-if="label" class="vector-label">{{ label }}</div>
    <BuiNumberField
      v-for="(v, i) in vals"
      :key="i"
      :model-value="v"
      :vector-index="i"
      :label="axes[i] || ''"
      :hide-label="!axes[i]"
      label-align="left"
      :min="min"
      :max="max"
      :step="step"
      :precision="precision"
      :integer="integer"
      :suffix="suffix"
      :description="description"
      :scrub-scale="scrubScale"
      @update:model-value="onChildUpdate(i, $event)"
      @change="onChildChange"
    />
  </div>
</template>
