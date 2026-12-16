<script setup lang="ts">
// Blender number field / slider: continuous scrub with hidden cursor, Shift 10x
// finer, Ctrl snapping, click-to-type formula evaluation (expr_pylike_eval),
// arrow clicks, Ctrl+Wheel stepping, Ctrl+C/V, minus, Backspace reset, context
// menu, Tab traversal and undo/redo. v-model ready.
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  clipboard, undoStack, setStatus, focusablesIn, clamp,
} from "../core/runtime";
import { formatNumber } from "../core/format";
import { evalNumber } from "../core/expr";
import { showContextMenu } from "../core/menu";
import { VECTOR_GROUP_KEY } from "../core/groups";
import type { BuiVectorGroup } from "../core/groups";

const props = withDefaults(
  defineProps<{
    modelValue: number;
    label?: string;
    min?: number | null;
    max?: number | null;
    step?: number | null;
    precision?: number;
    integer?: boolean | null;
    suffix?: string;
    slider?: boolean;
    defaultValue?: number;
    description?: string;
    labelAlign?: "left" | "right";
    hideLabel?: boolean;
    labelWidth?: number | null;
    extraClass?: string;
    scrubScale?: number;
    vectorIndex?: number;
  }>(),
  {
    label: "",
    min: null,
    max: null,
    step: null,
    precision: 3,
    integer: null,
    suffix: "",
    slider: false,
    defaultValue: undefined,
    description: "",
    labelAlign: "right",
    hideLabel: false,
    labelWidth: null,
    extraClass: "",
    scrubScale: 10,
    vectorIndex: undefined,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: number): void;
  (e: "change", v: number): void;
}>();

const vectorGroup = inject<BuiVectorGroup | null>(VECTOR_GROUP_KEY, null);

const initial = Number(props.modelValue);
const isInteger =
  props.integer === null || props.integer === undefined
    ? !props.slider && Number.isInteger(initial) && (props.step === null || props.step === undefined || Number.isInteger(props.step))
    : Boolean(props.integer);
const stepResolved = props.step === null || props.step === undefined ? (isInteger ? 1 : 0.1) : props.step;
const defaultResolved = props.defaultValue === undefined ? initial : props.defaultValue;

const current = ref<number>(initial);
const editing = ref(false);
const editText = ref("");
const invalid = ref(false);
const inputEl = ref<HTMLInputElement | null>(null);
const rootEl = ref<HTMLElement | null>(null);
const wrapEl = ref<HTMLElement | null>(null);
let invalidTimer: any = null;
let textUndo: string[] = [];
let textRedo: string[] = [];
let lastEditValue = "";

watch(
  () => props.modelValue,
  (v) => {
    const next = coerce(Number(v));
    if (next !== current.value) {
      current.value = next;
      if (editing.value) lastEditValue = editText.value;
    }
  },
);

const displayText = computed(() =>
  formatNumber(current.value, { precision: props.precision, integer: isInteger, suffix: props.suffix }),
);

const fillPct = computed(() => {
  const lo = props.min ?? 0;
  const hi = props.max ?? 1;
  if (hi === lo) return 0;
  return clamp((current.value - lo) / (hi - lo), 0, 1) * 100;
});

function coerce(v: number): number {
  if (typeof v !== "number" || Number.isNaN(v)) return current.value;
  if (isInteger) v = Math.round(v);
  v = clamp(v, props.min ?? undefined, props.max ?? undefined) as number;
  return v;
}

function applyValue(v: number, notify = true) {
  const next = coerce(v);
  const changed = next !== current.value;
  current.value = next;
  if (changed) {
    if (notify) {
      emit("update:modelValue", next);
      emit("change", next);
    }
  }
  return changed;
}

function record(oldV: number, newV: number, labelOverride?: string) {
  if (oldV === newV) return;
  const labelName = labelOverride || props.label || "value";
  undoStack.push({
    key: `num-${labelName}-${props.vectorIndex ?? "s"}`,
    label: `Change ${labelName}`,
    undo: () => applyValue(oldV),
    redo: () => applyValue(newV),
  });
}

function setValue(v: number, { notify = true, recordUndo = false } = {}) {
  const old = current.value;
  applyValue(v, notify);
  if (recordUndo) record(old, current.value);
}

// -- editing -----------------------------------------------------------------

function clearError() {
  invalid.value = false;
  clearTimeout(invalidTimer);
}
function flipError() {
  invalid.value = true;
  clearTimeout(invalidTimer);
  invalidTimer = setTimeout(() => (invalid.value = false), 800);
}

function enterEditing() {
  if (editing.value) return;
  editing.value = true;
  clearError();
  textUndo = [];
  textRedo = [];
  editText.value = displayText.value;
  lastEditValue = editText.value;
  nextTick(() => {
    inputEl.value?.focus();
    inputEl.value?.select();
  });
}

function finishEditing() {
  editing.value = false;
  clearError();
  editText.value = "";
}

function commitEditing(): boolean {
  if (!editing.value) return false;
  const text = editText.value;
  const parsed = evalNumber(text);
  if (parsed === null) {
    flipError();
    setStatus(`Invalid expression: ${text}`, "err");
    return false;
  }
  let next = parsed;
  if (isInteger) next = Math.round(next);
  next = clamp(next, props.min ?? undefined, props.max ?? undefined) as number;
  const old = current.value;
  finishEditing();
  applyValue(next);
  record(old, current.value);
  return true;
}

function cancelEditing() {
  finishEditing();
  setStatus("Cancelled");
}

function onInput(e: Event) {
  const val = (e.target as HTMLInputElement).value;
  const prev = editText.value;
  editText.value = val;
  if (val !== lastEditValue) {
    textUndo.push(lastEditValue);
    if (textUndo.length > 100) textUndo.shift();
    textRedo.length = 0;
    lastEditValue = val;
  }
  clearError();
  void prev;
}

function onEditBlur() {
  if (editing.value) commitEditing();
}

function focusNext(dir: 1 | -1) {
  const list = focusablesIn();
  const idx = list.findIndex((el) => el === rootEl.value || el.contains(rootEl.value));
  if (idx < 0 || !list.length) return;
  const nextEl = list[(idx + dir + list.length) % list.length] as any;
  nextEl.__widget?.focus?.();
  nextEl.dispatchEvent(new CustomEvent("bui-tab-focus", { bubbles: true }));
}

function onEditKey(e: KeyboardEvent) {
  e.stopPropagation();
  if (e.key === "Enter") {
    e.preventDefault();
    commitEditing();
  } else if (e.key === "Escape") {
    e.preventDefault();
    cancelEditing();
  } else if (e.key === "Tab") {
    e.preventDefault();
    const dir: 1 | -1 = e.shiftKey ? -1 : 1;
    const ok = commitEditing();
    if (ok) focusNext(dir);
    else nextTick(() => inputEl.value?.focus());
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    if (e.shiftKey) {
      const v = textRedo.pop();
      if (v !== undefined) {
        textUndo.push(editText.value);
        editText.value = v;
        lastEditValue = v;
      }
    } else {
      const v = textUndo.pop();
      if (v !== undefined) {
        textRedo.push(editText.value);
        editText.value = v;
        lastEditValue = v;
      }
    }
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
    e.preventDefault();
    const v = textRedo.pop();
    if (v !== undefined) {
      textUndo.push(editText.value);
      editText.value = v;
      lastEditValue = v;
    }
  }
}

// -- pointer scrub -----------------------------------------------------------

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  startValue: number;
  rect: DOMRect;
  arrow: number;
  moved: boolean;
  peers: { p: any; start: number; now: number }[] | null;
}
let drag: DragState | null = null;
let scrubbing = false;

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0 || editing.value) return;
  e.preventDefault();
  rootEl.value?.focus({ preventScroll: true });
  const rect = wrapEl.value!.getBoundingClientRect();
  const nearLeft = !props.slider && e.clientX - rect.left <= 8;
  const nearRight = !props.slider && rect.right - e.clientX <= 8;
  drag = {
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    startValue: current.value,
    rect,
    arrow: nearLeft ? -1 : nearRight ? 1 : 0,
    moved: false,
    peers: null,
  };
  if (e.altKey && vectorGroup && !props.slider) {
    drag.peers = vectorGroup.getApis().filter((p: any) => p !== api).map((p: any) => ({ p, start: p.getValue(), now: p.getValue() }));
  }
  try {
    wrapEl.value?.setPointerCapture?.(e.pointerId);
  } catch {
    // ignore
  }
}

function scrubDelta(e: PointerEvent) {
  if (!drag) return;
  const dx = e.clientX - drag.startX;
  let delta: number;
  if (props.slider) {
    const lo = props.min ?? 0;
    const hi = props.max ?? 1;
    delta = (dx / Math.max(1, drag.rect.width)) * (hi - lo);
  } else {
    delta = (dx / props.scrubScale) * stepResolved;
  }
  if (e.shiftKey) delta *= 0.1;
  let next = drag.startValue + delta;
  if (e.ctrlKey || e.metaKey) {
    const snapUnit = stepResolved >= 1 ? stepResolved : stepResolved * 10;
    next = Math.round(next / snapUnit) * snapUnit;
  }
  next = coerce(next);
  applyValue(next);
  if (drag.peers) {
    const peerDelta = next - drag.startValue;
    for (const peer of drag.peers) {
      const pv = peer.p._coerce(peer.start + peerDelta);
      peer.p._applyValue(pv);
      peer.now = pv;
    }
  }
}

function onPointerMove(e: PointerEvent) {
  if (!drag) return;
  const dx = Math.abs(e.clientX - drag.startX);
  const dy = Math.abs(e.clientY - drag.startY);
  if (!drag.moved) {
    if (dx < 3 && dy < 3) return;
    drag.moved = true;
    scrubbing = true;
    document.body.classList.add("scrubbing");
  }
  scrubDelta(e);
}

function onPointerUp(e: PointerEvent) {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (scrubbing) {
    scrubbing = false;
    document.body.classList.remove("scrubbing");
    const oldV = d.startValue;
    if (current.value !== oldV) {
      if (d.peers && d.peers.length) {
        const changed: any[] = [{ w: api, old: oldV, now: current.value }];
        for (const peer of d.peers) changed.push({ w: peer.p, old: peer.start, now: peer.now });
        undoStack.push({
          key: `num-${props.label || "vector"}-group`,
          label: `Change ${props.label || "vector"}`,
          undo: () => changed.forEach((c) => c.w._applyValue(c.old)),
          redo: () => changed.forEach((c) => c.w._applyValue(c.now)),
        });
      } else {
        record(oldV, current.value);
      }
      setStatus(`${props.label || "Value"} = ${displayText.value}`);
    }
    return;
  }
  if (d.arrow !== 0) {
    const before = current.value;
    applyValue(current.value + d.arrow * stepResolved);
    record(before, current.value);
    setStatus(`${props.label || "Value"} = ${displayText.value}`);
    return;
  }
  if (Math.abs(e.clientX - d.startX) < 3 && Math.abs(e.clientY - d.startY) < 3) {
    enterEditing();
  }
}

function onWheel(e: WheelEvent) {
  if (!(e.ctrlKey || e.metaKey) || editing.value) return;
  e.preventDefault();
  const before = current.value;
  const dir = e.deltaY < 0 ? 1 : -1;
  applyValue(current.value + dir * stepResolved);
  if (current.value !== before) {
    record(before, current.value);
    setStatus(`${props.label || "Value"} = ${displayText.value}`);
  }
}

function onContextMenu(e: MouseEvent) {
  e.preventDefault();
  e.stopPropagation();
  showContextMenu(e.clientX, e.clientY, [
    { label: "Copy Value", onClick: () => copyValue(false) },
    { label: "Paste Value", onClick: () => pasteValue(false) },
    { label: "Reset to Default Value", onClick: () => reset() },
  ]);
}

function onRootKeyDown(e: KeyboardEvent) {
  if (editing.value) return;
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    enterEditing();
  } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
    e.preventDefault();
    stepBy(1);
  } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
    e.preventDefault();
    stepBy(-1);
  } else if (e.key === "Backspace") {
    e.preventDefault();
    e.stopPropagation();
    reset();
  }
}

// -- shortcuts ---------------------------------------------------------------

function copyValue(useGroup = false) {
  clipboard.value =
    useGroup && vectorGroup
      ? { kind: "vector", values: vectorGroup.getValues().slice() }
      : { kind: "scalar", value: current.value };
  setStatus(useGroup && vectorGroup ? "Copied vector" : "Copied value");
}

function pasteValue(useGroup = false) {
  const cb = clipboard.value;
  if (!cb) return;
  if (cb.kind === "vector" && useGroup && vectorGroup) {
    const oldVals = vectorGroup.getValues().slice();
    vectorGroup.setValues(cb.values.slice());
    undoStack.push({
      key: `num-${props.label || "vector"}-paste`,
      label: `Paste ${props.label || "vector"}`,
      undo: () => vectorGroup.setValues(oldVals),
      redo: () => vectorGroup.setValues(cb.values.slice()),
    });
    setStatus("Pasted vector");
    return;
  }
  if (cb.kind === "scalar") {
    const old = current.value;
    applyValue(cb.value);
    record(old, current.value);
    setStatus(`${props.label || "Value"} = ${displayText.value}`);
  }
}

function negate() {
  const old = current.value;
  applyValue(-current.value);
  record(old, current.value);
  setStatus(`${props.label || "Value"} = ${displayText.value}`);
}

function reset() {
  const old = current.value;
  applyValue(defaultResolved);
  record(old, current.value);
  setStatus(`${props.label || "Value"} reset to ${formatNumber(defaultResolved, { precision: props.precision, integer: isInteger, suffix: props.suffix })}`);
}

function stepBy(n: number) {
  const old = current.value;
  applyValue(current.value + n * stepResolved);
  record(old, current.value);
}

const api: any = {
  get el() {
    return rootEl.value;
  },
  label: props.label,
  isNumber: true,
  defaultValue: defaultResolved,
  get editing() {
    return editing.value;
  },
  getValue: () => current.value,
  setValue,
  copyValue,
  pasteValue,
  negate,
  reset,
  stepBy,
  enterEditing,
  focus: () => {
    rootEl.value?.focus({ preventScroll: true });
    enterEditing();
  },
  _coerce: coerce,
  _applyValue: (v: number) => applyValue(v),
};

function onTabFocus() {
  rootEl.value?.focus({ preventScroll: true });
  enterEditing();
}

onMounted(() => {
  if (rootEl.value) {
    (rootEl.value as any).__widget = api;
    rootEl.value.addEventListener("bui-tab-focus", onTabFocus);
  }
  if (vectorGroup && props.vectorIndex !== undefined) {
    vectorGroup.register(props.vectorIndex, api);
  }
});
onBeforeUnmount(() => {
  rootEl.value?.removeEventListener("bui-tab-focus", onTabFocus);
  if (vectorGroup && props.vectorIndex !== undefined) {
    vectorGroup.unregister(props.vectorIndex);
  }
  clearTimeout(invalidTimer);
});
defineExpose(api);
</script>

<template>
  <div
    ref="rootEl"
    class="prop-row num-control"
    :class="[{ 'no-label': hideLabel || !label }, extraClass]"
    data-focusable="1"
    :data-tip="description || null"
    tabindex="-1"
    @contextmenu="onContextMenu"
    @keydown="onRootKeyDown"
  >
    <div v-if="!hideLabel && label" class="prop-label" :class="'align-' + labelAlign" :style="labelWidth ? { width: labelWidth + 'px' } : undefined">
      {{ label }}
    </div>
    <div
      ref="wrapEl"
      class="num-wrap"
      :class="{ 'num-slider': slider, editing, invalid }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @wheel="onWheel"
    >
      <div v-if="slider" class="num-fill" :style="{ width: fillPct + '%' }"></div>
      <input
        v-if="editing"
        ref="inputEl"
        class="num-input"
        type="text"
        spellcheck="false"
        autocomplete="off"
        :value="editText"
        @input="onInput"
        @keydown="onEditKey"
        @blur="onEditBlur"
      />
      <span v-else class="num-value">{{ displayText }}</span>
    </div>
  </div>
</template>
