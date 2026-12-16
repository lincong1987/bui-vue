<script setup lang="ts">
import { computed, ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { setStatus } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    nodes?: any[];
    rows?: number;
    columns?: string[];
    modelValue?: any;
    description?: string;
  }>(),
  { nodes: () => [], rows: 8, columns: () => [], modelValue: null, description: "" },
);

const emit = defineEmits<{
  (e: "update:modelValue", node: any): void;
  (e: "change", node: any): void;
  (e: "toggle", node: any, col: string, on: boolean): void;
}>();

const version = ref(0);
const current = ref<any>(props.modelValue);
const bodyEl = ref<HTMLElement | null>(null);

watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined) current.value = v;
  },
);

const flattened = computed(() => {
  void version.value;
  const out: { node: any; depth: number }[] = [];
  const walk = (items: any[], depth: number) => {
    for (const node of items || []) {
      out.push({ node, depth });
      if (node.expanded !== false && node.children?.length) walk(node.children, depth + 1);
    }
  };
  walk(props.nodes, 0);
  return out;
});

function toggleExpand(node: any, e: Event) {
  e.stopPropagation();
  if (!node.children?.length) return;
  node.expanded = node.expanded === false;
  version.value++;
  setStatus(`${node.label} ${node.expanded ? "expanded" : "collapsed"}`);
}

function selectNode(node: any) {
  current.value = node;
  emit("update:modelValue", node);
  emit("change", node);
  setStatus(`Selected: ${node.label}`);
}

function toggleColumn(node: any, col: string, e: Event) {
  e.stopPropagation();
  node.toggles = node.toggles || {};
  node.toggles[col] = !node.toggles[col];
  version.value++;
  emit("toggle", node, col, node.toggles[col]);
  setStatus(`${node.label}: ${col} ${node.toggles[col] ? "on" : "off"}`);
}
</script>

<template>
  <div ref="bodyEl" class="tree-view" tabindex="0" :data-tip="description || null">
    <div class="tree-header">
      <span class="tree-name-col">Outliner</span>
      <span v-for="c in columns" :key="c" class="tree-col"> </span>
    </div>
    <div class="tree-body" :style="{ height: rows * 22 + 'px' }">
      <div
        v-for="item in flattened"
        :key="item.node.label + item.depth"
        class="tree-row"
        :class="{ selected: item.node === current }"
        :style="{ paddingLeft: 6 + item.depth * 14 + 'px' }"
        @click="selectNode(item.node)"
      >
        <span
          class="tree-arrow"
          :class="{ empty: !item.node.children?.length }"
          @click="toggleExpand(item.node, $event)"
        >
          <BuiIcon :name="item.node.expanded === false ? 'chevronRight' : 'chevronDown'" :size="11" />
        </span>
        <BuiIcon :name="item.node.icon || 'object'" :size="13" />
        <span class="tree-label">{{ item.node.label }}</span>
        <button
          v-for="col in columns"
          :key="col"
          class="tree-toggle"
          :class="{ on: !!item.node.toggles?.[col] }"
          type="button"
          @click="toggleColumn(item.node, col, $event)"
        >
          <BuiIcon :name="item.node.toggles?.[col] ? 'eye' : 'close'" :size="12" />
        </button>
      </div>
    </div>
  </div>
</template>
