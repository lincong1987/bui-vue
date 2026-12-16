<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { setStatus } from "../core/runtime";

const pts = ref<number[][]>([
  [0, 0],
  [0.3, 0.18],
  [0.7, 0.85],
  [1, 1],
]);
const canvasEl = ref<HTMLCanvasElement | null>(null);
let dragIdx = -1;

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function toPx(p: number[]) {
  return [40 + p[0] * 440, 280 - p[1] * 260];
}

function redraw() {
  const canvas = canvasEl.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 520, 320);
  ctx.strokeStyle = "rgba(120,120,120,0.35)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const x = 40 + (i / 5) * 440;
    const y = 20 + (i / 5) * 260;
    ctx.beginPath();
    ctx.moveTo(x, 20);
    ctx.lineTo(x, 280);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(480, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "#b0b0b0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  const samples = 120;
  const list = pts.value;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    let k = 0;
    while (k < list.length - 2 && t > list[k + 1][0]) k++;
    const p0 = list[Math.max(0, k - 1)];
    const p1 = list[k];
    const p2 = list[Math.min(list.length - 1, k + 1)];
    const p3 = list[Math.min(list.length - 1, k + 2)];
    const span = p2[0] - p1[0] || 1;
    const u = clamp01((t - p1[0]) / span);
    const y =
      0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * u +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u * u +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u * u * u);
    const [px, py] = toPx([t, clamp01(y)]);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = "#4772b3";
  for (const p of list) {
    const [px, py] = toPx(p);
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

watch(pts, redraw, { deep: true });
onMounted(redraw);

function canvasPos(e: PointerEvent) {
  const canvas = canvasEl.value!;
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 520;
  const y = ((e.clientY - rect.top) / rect.height) * 320;
  return [(x - 40) / 440, (280 - y) / 260];
}

function onPointerDown(e: PointerEvent) {
  const canvas = canvasEl.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const px = ((e.clientX - rect.left) / rect.width) * 520;
  const py = ((e.clientY - rect.top) / rect.height) * 320;
  let best = -1;
  let bestD = 18;
  pts.value.forEach((p, i) => {
    const [qx, qy] = toPx(p);
    const d = Math.hypot(px - qx, py - qy);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  if (best < 0) return;
  e.preventDefault();
  dragIdx = best;
  try {
    canvas.setPointerCapture?.(e.pointerId);
  } catch {
    // ignore
  }
  setStatus(`Curve point ${best + 1}`);
}

function onPointerMove(e: PointerEvent) {
  if (dragIdx < 0) return;
  const [nx, ny] = canvasPos(e);
  const list = pts.value;
  const p = list[dragIdx];
  if (dragIdx === 0) p[0] = 0;
  else if (dragIdx === list.length - 1) p[0] = 1;
  else {
    const lo = list[dragIdx - 1][0] + 0.02;
    const hi = list[dragIdx + 1][0] - 0.02;
    p[0] = Math.max(lo, Math.min(hi, nx));
  }
  p[1] = clamp01(ny);
  redraw();
}

function onPointerUp() {
  dragIdx = -1;
}
</script>

<template>
  <div class="curve-wrap">
    <canvas
      ref="canvasEl"
      class="curve-canvas"
      width="520"
      height="320"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    ></canvas>
  </div>
</template>
