<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import BuiButton from "./BuiButton.vue";
import BuiColorSwatch from "./BuiColorSwatch.vue";
import { setStatus } from "../core/runtime";

interface Stop {
  pos: number;
  color: number[];
}

const stops = ref<Stop[]>([
  { pos: 0, color: [0, 0, 0, 1] },
  { pos: 0.35, color: [0.1, 0.22, 0.75, 1] },
  { pos: 0.7, color: [0.92, 0.45, 0.1, 1] },
  { pos: 1, color: [1, 1, 1, 1] },
]);
const selected = ref(1);
const canvasEl = ref<HTMLCanvasElement | null>(null);
const barWrapEl = ref<HTMLElement | null>(null);

function rgbCss(rgb: number[], alpha = 1) {
  return `rgba(${Math.round(rgb[0] * 255)},${Math.round(rgb[1] * 255)},${Math.round(rgb[2] * 255)},${alpha})`;
}

function draw() {
  const canvas = canvasEl.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 640, 24);
  const grad = ctx.createLinearGradient(0, 0, 640, 0);
  for (const s of [...stops.value].sort((a, b) => a.pos - b.pos)) {
    grad.addColorStop(Math.max(0, Math.min(1, s.pos)), rgbCss(s.color, s.color[3] ?? 1));
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 24);
}

watch(stops, draw, { deep: true });
onMounted(draw);

function onStopDown(i: number, e: PointerEvent) {
  e.preventDefault();
  e.stopPropagation();
  selected.value = i;
  const stop = stops.value[i];
  const move = (ev: PointerEvent) => {
    const rect = barWrapEl.value?.getBoundingClientRect();
    if (!rect) return;
    stop.pos = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
    draw();
  };
  const up = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
}

function onSwatchColor(v: number[]) {
  if (stops.value[selected.value]) stops.value[selected.value].color = v.slice();
}

function addStop() {
  const pos = stops.value.length ? (stops.value[stops.value.length - 1].pos + 0.15) % 1 : 0.5;
  stops.value.push({ pos, color: [0.5, 0.5, 0.5, 1] });
  selected.value = stops.value.length - 1;
  setStatus(`Added stop at ${pos.toFixed(2)}`);
}

function removeStop() {
  if (stops.value.length > 2) {
    stops.value.splice(selected.value, 1);
    selected.value = Math.min(selected.value, stops.value.length - 1);
  }
}
</script>

<template>
  <div class="color-ramp">
    <div ref="barWrapEl" class="ramp-bar-wrap">
      <canvas ref="canvasEl" class="ramp-bar" width="640" height="24"></canvas>
      <div class="ramp-stops">
        <button
          v-for="(s, i) in stops"
          :key="i"
          class="ramp-stop"
          :class="{ selected: i === selected }"
          type="button"
          :style="{ left: s.pos * 100 + '%', borderTopColor: rgbCss(s.color) }"
          :aria-label="`Stop ${i + 1}`"
          @pointerdown="onStopDown(i, $event)"
        ></button>
      </div>
    </div>
    <div class="ramp-controls">
      <BuiButton label="Add Stop" icon-name="plus" @click="addStop" />
      <BuiButton label="Remove Stop" icon-name="minus" @click="removeStop" />
      <BuiColorSwatch
        v-if="stops[selected]"
        label="Stop Color"
        :model-value="stops[selected].color"
        @update:model-value="onSwatchColor"
      />
    </div>
  </div>
</template>
