<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { setStatus, undoStack } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    items?: string[];
    rows?: number;
    icons?: (string | null)[] | null;
    modelValue?: number | null;
    description?: string;
  }>(),
  { items: () => [], rows: 5, icons: null, modelValue: null, description: "" },
);

const emit = defineEmits<{
  (e: "update:modelValue", i: number): void;
  (e: "change", i: number): void;
  (e: "rename", i: number, name: string): void;
}>();

const list = ref<string[]>([...props.items]);
const current = ref<number | null>(props.modelValue);
const scroll = ref(0);
const editingIndex = ref(-1);
const editValue = ref("");
const rootEl = ref<HTMLElement | null>(null);

watch(
  () => props.items,
  (v) => {
    list.value = [...v];
    scroll.value = 0;
  },
  { deep: true },
);
watch(
  () => props.modelValue,
  (v) => {
    if (v !== undefined) current.value = v;
  },
);

const heightPx = computed(() => props.rows * 22 + 4);
const visibleCount = computed(() => Math.ceil(heightPx.value / 22));
const visibleRows = computed(() =>
  list.value
    .map((text, index) => ({ text, index }))
    .slice(scroll.value, scroll.value + visibleCount.value),
);

function select(i: number) {
  current.value = i;
  emit("update:modelValue", i);
  emit("change", i);
}

function onWheel(e: WheelEvent) {
  e.preventDefault();
  const maxScroll = Math.max(0, list.value.length - props.rows + 1);
  scroll.value = Math.max(0, Math.min(maxScroll, scroll.value + (e.deltaY > 0 ? 1 : -1)));
}

function startRename(i: number) {
  editingIndex.value = i;
  editValue.value = list.value[i];
  nextTick(() => {
    const input = rootEl.value?.querySelector(".list-rename") as HTMLInputElement | null;
    input?.focus();
    input?.select();
  });
}

function finishRename(commit: boolean) {
  const i = editingIndex.value;
  if (i < 0) return;
  editingIndex.value = -1;
  if (!commit) return;
  const next = editValue.value;
  if (next && next !== list.value[i]) {
    const old = list.value[i];
    list.value[i] = next;
    emit("rename", i, next);
    undoStack.push({
      key: "list-" + i,
      label: "Rename list item",
      undo: () => {
        list.value[i] = old;
      },
      redo: () => {
        list.value[i] = next;
      },
    });
    setStatus(`Renamed: ${next}`);
  }
}

function onRenameKey(e: KeyboardEvent) {
  e.stopPropagation();
  if (e.key === "Enter") finishRename(true);
  else if (e.key === "Escape") finishRename(false);
}

function onKeyDown(e: KeyboardEvent) {
  if (editingIndex.value >= 0) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const dir = e.key === "ArrowDown" ? 1 : -1;
    let next = (current.value ?? -1) + dir;
    next = Math.max(0, Math.min(list.value.length - 1, next));
    current.value = next;
    if (next < scroll.value) scroll.value = next;
    if (next >= scroll.value + props.rows) scroll.value = next - props.rows + 1;
    emit("update:modelValue", next);
    emit("change", next);
  }
}
</script>

<template>
  <div
    ref="rootEl"
    class="list-view"
    tabindex="0"
    :data-tip="description || null"
    :style="{ height: heightPx + 'px' }"
    @wheel="onWheel"
    @keydown="onKeyDown"
  >
    <div class="list-rows">
      <div
        v-for="row in visibleRows"
        :key="row.index"
        class="list-row"
        :class="{ selected: row.index === current }"
        :data-index="row.index"
        @click="select(row.index)"
        @dblclick="startRename(row.index)"
      >
        <BuiIcon v-if="icons && icons[row.index]" :name="(icons[row.index] === '' ? 'dot' : icons[row.index]) as string" :size="13" />
        <input
          v-if="editingIndex === row.index"
          v-model="editValue"
          class="list-rename"
          @keydown="onRenameKey"
          @blur="finishRename(true)"
        />
        <span v-else class="list-label">{{ row.text }}</span>
      </div>
    </div>
  </div>
</template>
