<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import { focusablesIn, setStatus, undoStack } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    placeholder?: string;
    live?: boolean;
    description?: string;
    icon?: string | null;
    labelAlign?: "left" | "right";
    hideLabel?: boolean;
    mono?: boolean;
    readOnly?: boolean;
    type?: string;
  }>(),
  {
    modelValue: "",
    label: "",
    placeholder: "",
    live: false,
    description: "",
    icon: null,
    labelAlign: "right",
    hideLabel: false,
    mono: false,
    readOnly: false,
    type: "text",
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
  (e: "change", v: string): void;
}>();

const current = ref(String(props.modelValue));
const committed = ref(current.value);
const inputEl = ref<HTMLInputElement | null>(null);
const rootEl = ref<HTMLElement | null>(null);
let textUndo: string[] = [];
let textRedo: string[] = [];

watch(
  () => props.modelValue,
  (v) => {
    const next = String(v ?? "");
    if (next !== committed.value) {
      current.value = next;
      committed.value = next;
      if (inputEl.value) inputEl.value.value = next;
    }
  },
);

function onInput(e: Event) {
  const input = e.target as HTMLInputElement;
  const next = input.value;
  const prev = current.value;
  if (next === prev) return;
  textUndo.push(prev);
  if (textUndo.length > 100) textUndo.shift();
  textRedo.length = 0;
  current.value = next;
  if (props.live) {
    emit("update:modelValue", next);
    emit("change", next);
  }
}

function commit() {
  const input = inputEl.value;
  if (!input) return;
  const next = input.value;
  if (next === committed.value) return;
  const old = committed.value;
  committed.value = next;
  current.value = next;
  undoStack.push({
    key: "text-" + (props.label || Math.random().toString(36).slice(2)),
    label: `Edit ${props.label || "text"}`,
    undo: () => {
      committed.value = old;
      current.value = old;
      if (inputEl.value) inputEl.value.value = old;
      emit("update:modelValue", old);
      emit("change", old);
    },
    redo: () => {
      committed.value = next;
      current.value = next;
      if (inputEl.value) inputEl.value.value = next;
      emit("update:modelValue", next);
      emit("change", next);
    },
  });
  if (!props.live) {
    emit("update:modelValue", next);
    emit("change", next);
  }
  setStatus(`${props.label || "Text"}: ${next}`);
}

function setValue(v: string, notify = false) {
  current.value = String(v);
  committed.value = String(v);
  if (inputEl.value) inputEl.value.value = String(v);
  if (notify) {
    emit("update:modelValue", String(v));
    emit("change", String(v));
  }
}

function focusNext(dir: 1 | -1) {
  const list = focusablesIn();
  const idx = list.findIndex((el) => el === rootEl.value);
  if (idx < 0) {
    inputEl.value?.blur();
    return;
  }
  const nextEl = list[(idx + dir + list.length) % list.length] as any;
  nextEl.__widget?.focus?.();
  nextEl.dispatchEvent(new CustomEvent("bui-tab-focus", { bubbles: true }));
}

function onKeyDown(e: KeyboardEvent) {
  e.stopPropagation();
  if (e.key === "Enter") {
    e.preventDefault();
    commit();
    inputEl.value?.blur();
  } else if (e.key === "Escape") {
    e.preventDefault();
    inputEl.value!.value = committed.value;
    current.value = committed.value;
    inputEl.value?.blur();
  } else if (e.key === "Tab") {
    e.preventDefault();
    commit();
    focusNext(e.shiftKey ? -1 : 1);
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    if (e.shiftKey) {
      const v = textRedo.pop();
      if (v !== undefined) {
        textUndo.push(current.value);
        current.value = v;
        if (inputEl.value) inputEl.value.value = v;
        if (props.live) emit("update:modelValue", v);
      }
    } else {
      const v = textUndo.pop();
      if (v !== undefined) {
        textRedo.push(current.value);
        current.value = v;
        if (inputEl.value) inputEl.value.value = v;
        if (props.live) emit("update:modelValue", v);
      }
    }
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
    e.preventDefault();
    const v = textRedo.pop();
    if (v !== undefined) {
      textUndo.push(current.value);
      current.value = v;
      if (inputEl.value) inputEl.value.value = v;
      if (props.live) emit("update:modelValue", v);
    }
  }
}

function onBlur() {
  commit();
}

const api: any = {
  get el() {
    return rootEl.value;
  },
  label: props.label,
  isText: true,
  getValue: () => inputEl.value?.value ?? current.value,
  setValue,
  focus: () => {
    inputEl.value?.focus();
    inputEl.value?.select();
  },
};
function onTabFocus() {
  nextTick(() => api.focus());
}
onMounted(() => {
  if (rootEl.value) {
    (rootEl.value as any).__widget = api;
    rootEl.value.addEventListener("bui-tab-focus", onTabFocus);
  }
});
onBeforeUnmount(() => rootEl.value?.removeEventListener("bui-tab-focus", onTabFocus));
defineExpose(api);
</script>

<template>
  <div
    ref="rootEl"
    class="prop-row text-control"
    :class="{ 'no-label': hideLabel || !label }"
    :data-tip="description || null"
    data-focusable="1"
  >
    <div v-if="!hideLabel && label" class="prop-label" :class="'align-' + labelAlign">{{ label }}</div>
    <div class="text-wrap" :class="{ mono, 'has-icon': !!icon }">
      <span v-if="icon" class="text-icon"><BuiIcon :name="icon" :size="14" /></span>
      <input
        ref="inputEl"
        class="text-input"
        :type="type"
        :placeholder="placeholder"
        spellcheck="false"
        autocomplete="off"
        :readonly="readOnly"
        :value="current"
        @input="onInput"
        @keydown="onKeyDown"
        @blur="onBlur"
      />
    </div>
  </div>
</template>
