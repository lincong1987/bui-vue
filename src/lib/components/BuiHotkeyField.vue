<script setup lang="ts">
import { ref } from "vue";
import { setStatus } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    label?: string;
    description?: string;
  }>(),
  { modelValue: "", label: "", description: "" },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
  (e: "change", v: string): void;
}>();

const current = ref(props.modelValue);
const recording = ref(false);

function formatCombo(e: KeyboardEvent): string | null {
  const parts: string[] = [];
  if (e.shiftKey) parts.push("Shift");
  if (e.ctrlKey) parts.push("Ctrl");
  if (e.altKey) parts.push("Alt");
  let key = e.key;
  if (key === " ") key = "Space";
  else if (key === "Control" || key === "Shift" || key === "Alt" || key === "Meta") return null;
  else if (key.length === 1) key = key.toUpperCase();
  parts.push(key);
  return parts.join(" ");
}

function onKey(e: KeyboardEvent) {
  e.preventDefault();
  e.stopPropagation();
  if (e.key === "Escape") {
    stopRecording();
    return;
  }
  const combo = formatCombo(e);
  if (!combo) return;
  current.value = combo;
  stopRecording();
  emit("update:modelValue", combo);
  emit("change", combo);
  setStatus(`Hotkey: ${combo}`);
}

function stopRecording() {
  recording.value = false;
  window.removeEventListener("keydown", onKey, true);
}
function startRecording() {
  recording.value = true;
  window.addEventListener("keydown", onKey, true);
}
</script>

<template>
  <div class="prop-row hotkey-control" :data-tip="description || null">
    <div v-if="label" class="prop-label align-right">{{ label }}</div>
    <button class="widget-btn hotkey-btn" :class="{ recording }" type="button" @click="startRecording">
      <span class="hotkey-text">{{ recording ? "Press a key…" : current || "Press a key" }}</span>
    </button>
  </div>
</template>
