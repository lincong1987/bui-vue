<script setup lang="ts">
import { onMounted, ref } from "vue";

const canvasEl = ref<HTMLCanvasElement | null>(null);

function draw() {
  const canvas = canvasEl.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  for (let i = 0; i < 48; i++) {
    const t = i / 47;
    const hgt = Math.max(0.08, 0.25 + 0.7 * t * (1 - t) * 4 * Math.abs(Math.sin(t * 7)) * 0.5);
    ctx.fillStyle = "rgba(160,170,185,0.75)";
    const x = 6 + i * 13;
    const bh = hgt * 170;
    ctx.fillRect(x, 190 - bh, 9, bh);
  }
}

onMounted(draw);
</script>

<template>
  <canvas ref="canvasEl" class="histogram" width="640" height="200"></canvas>
</template>
