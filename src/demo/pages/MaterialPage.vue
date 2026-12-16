<script setup lang="ts">
import { ref } from "vue";
import BuiPanel from "@lib/components/BuiPanel.vue";
import BuiPanelGroup from "@lib/components/BuiPanelGroup.vue";
import BuiColorSwatch from "@lib/components/BuiColorSwatch.vue";
import BuiNumberSlider from "@lib/components/BuiNumberSlider.vue";
import BuiNumberField from "@lib/components/BuiNumberField.vue";
import BuiGridView from "@lib/components/BuiGridView.vue";
import BuiColorRamp from "@lib/components/BuiColorRamp.vue";
import BuiCurveMapping from "@lib/components/BuiCurveMapping.vue";
import BuiHistogram from "@lib/components/BuiHistogram.vue";
import { setStatus } from "@lib/core/runtime";

const baseColor = ref<number[]>([0.8, 0.2, 0.15, 1.0]);
const emission = ref<number[]>([1.0, 0.6, 0.2, 0.5]);
const metallic = ref(0.0);
const roughness = ref(0.5);
const ior = ref(1.45);

const tiles = [
  ["Metal", [0.7, 0.72, 0.75, 1]],
  ["Gold", [0.95, 0.75, 0.3, 1]],
  ["Glass", [0.6, 0.85, 0.95, 1]],
  ["Rubber", [0.15, 0.15, 0.15, 1]],
  ["Emission", [1.0, 0.5, 0.2, 1]],
  ["Wood", [0.5, 0.3, 0.15, 1]],
  ["World", "WORLD"],
  ["Node", "NODE"],
];
const tileIndex = ref<number | null>(null);

function onTile(i: number) {
  tileIndex.value = i;
  setStatus(`Activated material tile ${i + 1}`);
}
</script>

<template>
  <div class="section-title">
    <span>Material</span>
    <small>Color swatches → picker, ramp and curve editors, preview tiles</small>
  </div>
  <BuiPanelGroup class="panel-stack">
    <BuiPanel panel-id="surface" title="Surface" icon-name="material">
      <BuiColorSwatch
        label="Base Color"
        v-model="baseColor"
        @change="(c: number[]) => setStatus(`Base Color = rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${c[3]})`)"
      />
      <BuiColorSwatch label="Emission" v-model="emission" description="Second swatch (alpha 0.5)" />
      <BuiNumberSlider label="Metallic" v-model="metallic" :min="0" :max="1" :step="0.05" />
      <BuiNumberSlider label="Roughness" v-model="roughness" :min="0" :max="1" :step="0.05" />
      <BuiNumberField label="IOR" v-model="ior" :min="1" :max="4" :step="0.01" :integer="false" />
    </BuiPanel>

    <BuiPanel panel-id="preview" title="Preview">
      <BuiGridView :items="tiles" :columns="4" :model-value="tileIndex" @activate="onTile" />
    </BuiPanel>

    <BuiPanel panel-id="color-ramp" title="Color Ramp" icon-name="ramp">
      <BuiColorRamp />
    </BuiPanel>

    <BuiPanel panel-id="rgb-curves" title="RGB Curves" icon-name="curve">
      <BuiCurveMapping />
    </BuiPanel>

    <BuiPanel panel-id="histogram" title="Histogram">
      <BuiHistogram />
    </BuiPanel>
  </BuiPanelGroup>
</template>
