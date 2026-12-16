<script setup lang="ts">
import { reactive, ref } from "vue";
import BuiPanel from "@lib/components/BuiPanel.vue";
import BuiPanelGroup from "@lib/components/BuiPanelGroup.vue";
import BuiVectorField from "@lib/components/BuiVectorField.vue";
import BuiNumberSlider from "@lib/components/BuiNumberSlider.vue";
import BuiNumberField from "@lib/components/BuiNumberField.vue";
import BuiDropdown from "@lib/components/BuiDropdown.vue";
import BuiCheckbox from "@lib/components/BuiCheckbox.vue";
import BuiToggle from "@lib/components/BuiToggle.vue";
import BuiColorSwatch from "@lib/components/BuiColorSwatch.vue";
import { setStatus } from "@lib/core/runtime";

const location = ref<number[]>([0.0, 1.25, 0.0]);
const rotation = ref<number[]>([0.0, 0.0, 90.0]);
const scale = ref(1.0);
const mode = ref("Object Mode");
const modes = ["Object Mode", "Edit Mode", "Sculpt Mode", "Vertex Paint", "Weight Paint", "Texture Paint"];
const modeIcons = ["cursor", "cursor", "dot", "material", "material", "material"];

const visToggles = reactive([
  { icon: "cursor", on: true, desc: "Selectable" },
  { icon: "eye", on: true, desc: "Show in viewports" },
  { icon: "render", on: true, desc: "Show in renders" },
]);

const visChecks = reactive([
  { label: "Camera", on: true },
  { label: "Diffuse", on: true },
  { label: "Glossy", on: true },
  { label: "Transmission", on: true },
  { label: "Volume Scatter", on: false },
  { label: "Shadow", on: true },
]);

const maskShadow = ref(false);
const maskHoldout = ref(false);
const motionBlur = ref(true);
const motionSteps = ref(1);
const displayAs = ref("Textured");
const showInFront = ref(false);
const viewportColor = ref<number[]>([0.8, 0.8, 0.8, 1]);
</script>

<template>
  <div class="section-title">
    <span>Object</span>
    <small>Properties editor · Blender's vector fields, sliders and panels</small>
  </div>
  <BuiPanelGroup class="panel-stack">
    <BuiPanel panel-id="transform" title="Transform">
      <div class="vector-block">
        <div class="vector-title">Location</div>
        <BuiVectorField
          v-model="location"
          axes="XYZ"
          suffix=" m"
          :step="0.01"
          :integer="false"
          @change="(v: number[]) => setStatus(`Location = (${v.map((x) => x.toFixed(2)).join(', ')}) m`)"
        />
      </div>
      <div class="vector-block">
        <div class="vector-title">Rotation</div>
        <BuiVectorField
          v-model="rotation"
          axes="XYZ"
          suffix="°"
          :step="5"
          :integer="false"
          @change="(v: number[]) => setStatus(`Rotation = (${v.map((x) => x.toFixed(0)).join(', ')})°`)"
        />
      </div>
      <BuiNumberSlider label="Scale" v-model="scale" :min="0" :max="4" :step="0.1" description="Uniform scale" />
      <BuiDropdown
        label="Mode"
        :items="modes"
        :icons="modeIcons"
        v-model="mode"
        @change="(v: string) => setStatus('Mode: ' + v)"
      />
    </BuiPanel>

    <BuiPanel panel-id="visibility" title="Visibility">
      <div class="toggle-row">
        <BuiToggle
          v-for="t in visToggles"
          :key="t.desc"
          v-model="t.on"
          :icon-on="t.icon"
          :icon-off="t.icon"
          :description="t.desc"
          @change="(v: boolean) => setStatus(`${t.desc}: ${v}`)"
        />
      </div>
      <div class="checkbox-grid paint-scope">
        <BuiCheckbox v-for="c in visChecks" :key="c.label" v-model="c.on" :label="c.label" />
      </div>
      <BuiPanel panel-id="mask" title="Mask">
        <div class="paint-scope checkbox-column">
          <BuiCheckbox label="Shadow Catcher" v-model="maskShadow" />
          <BuiCheckbox label="Holdout" v-model="maskHoldout" />
        </div>
      </BuiPanel>
      <BuiPanel panel-id="motion-blur" title="Motion Blur">
        <template #header-extra>
          <BuiCheckbox v-model="motionBlur" header description="Enable Motion Blur" />
        </template>
        <BuiNumberField label="Steps" v-model="motionSteps" :min="1" :max="7" description="Motion blur steps" />
      </BuiPanel>
    </BuiPanel>

    <BuiPanel panel-id="viewport-display" title="Viewport Display" :default-collapsed="true">
      <BuiDropdown label="Display As" :items="['Textured', 'Solid', 'Wireframe', 'Bounds']" v-model="displayAs" />
      <BuiCheckbox label="Show in Front" v-model="showInFront" />
      <BuiColorSwatch label="Color" v-model="viewportColor" />
    </BuiPanel>
  </BuiPanelGroup>
</template>
