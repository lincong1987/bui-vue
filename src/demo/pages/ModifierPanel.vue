<script setup lang="ts">
import { computed, ref } from "vue";
import BuiPanel from "@lib/components/BuiPanel.vue";
import BuiEnumRow from "@lib/components/BuiEnumRow.vue";
import BuiNumberField from "@lib/components/BuiNumberField.vue";
import BuiNumberSlider from "@lib/components/BuiNumberSlider.vue";
import BuiDropdown from "@lib/components/BuiDropdown.vue";
import BuiCheckbox from "@lib/components/BuiCheckbox.vue";
import BuiLabel from "@lib/components/BuiLabel.vue";
import { setStatus } from "@lib/core/runtime";

const props = defineProps<{ kind: string; panelId: string }>();

const titles: Record<string, string> = {
  Subdivision: "Subdivision Surface",
  Bevel: "Bevel",
  Array: "Array",
  Mirror: "Mirror",
  Solidify: "Solidify",
  Boolean: "Boolean",
  Weld: "Weld",
  Decimate: "Decimate",
};
const title = computed(() => titles[props.kind] || props.kind);
const on = (label: string) => (v: any) => setStatus(`${props.kind} › ${label} = ${typeof v === "number" ? v : v}`);

// Subdivision
const subdivType = ref("Catmull-Clark");
const levels = ref(2);
const renderLevels = ref(3);
const optimalDisplay = ref(true);
// Bevel
const bevelAffect = ref("Edges");
const widthType = ref("Offset");
const amount = ref(0.02);
const segments = ref(3);
const shape = ref(0.5);
const hardenNormals = ref(true);
const clampOverlap = ref(true);
// Array
const fitType = ref("Fixed Count");
const count = ref(6);
const relativeOffset = ref(true);
const factorX = ref(1.1);
const merge = ref(false);
const weldDistance = ref(0.001);
const limitMethod = ref("None");
// Mirror
const mirrorAxis = ref("X");
const mirrorU = ref(false);
const mirrorV = ref(false);
const clipping = ref(true);
const mirrorMerge = ref(true);
const mergeDistance = ref(0.001);
// Solidify
const thickness = ref(0.01);
const offset = ref(-1.0);
const evenThickness = ref(false);
const rim = ref(true);
</script>

<template>
  <BuiPanel :panel-id="panelId" :title="title" icon-name="modifier">
    <template v-if="kind === 'Subdivision'">
      <BuiEnumRow :items="['Catmull-Clark', 'Simple']" v-model="subdivType" @change="on('Type')" />
      <BuiNumberField label="Levels Viewport" v-model="levels" :min="0" :max="6" @change="on('Levels Viewport')" />
      <BuiNumberField label="Render" v-model="renderLevels" :min="0" :max="6" @change="on('Render')" />
      <BuiCheckbox label="Optimal Display" v-model="optimalDisplay" @change="on('Optimal Display')" />
    </template>

    <template v-else-if="kind === 'Bevel'">
      <BuiEnumRow :items="['Vertices', 'Edges']" v-model="bevelAffect" @change="on('Affect')" />
      <BuiDropdown label="Width Type" :items="['Offset', 'Width', 'Depth', 'Percent']" v-model="widthType" @change="on('Width Type')" />
      <BuiNumberField
        label="Amount"
        v-model="amount"
        :min="0"
        :step="0.01"
        suffix=" m"
        :integer="false"
        :default-value="0.02"
        @change="on('Amount')"
      />
      <BuiNumberField label="Segments" v-model="segments" :min="1" :max="32" @change="on('Segments')" />
      <BuiNumberSlider label="Shape" v-model="shape" :min="0" :max="1" :step="0.01" @change="on('Shape')" />
      <div class="paint-scope checkbox-column">
        <BuiCheckbox label="Harden Normals" v-model="hardenNormals" @change="on('Harden Normals')" />
        <BuiCheckbox label="Clamp Overlap" v-model="clampOverlap" @change="on('Clamp Overlap')" />
      </div>
    </template>

    <template v-else-if="kind === 'Array'">
      <BuiDropdown label="Fit Type" :items="['Fixed Count', 'Fit Curve', 'Fit Length']" v-model="fitType" @change="on('Fit Type')" />
      <BuiNumberField label="Count" v-model="count" :min="1" :max="100" @change="on('Count')" />
      <BuiCheckbox label="Relative Offset" v-model="relativeOffset" @change="on('Relative Offset')" />
      <BuiNumberField
        label="Factor X"
        v-model="factorX"
        :min="0"
        :step="0.05"
        :integer="false"
        :default-value="1.1"
        @change="on('Factor X')"
      />
      <BuiCheckbox label="Merge" v-model="merge" @change="on('Merge')" />
      <BuiPanel :panel-id="`weld-${panelId}`" title="Weld" :default-collapsed="true">
        <BuiNumberField
          label="Distance"
          v-model="weldDistance"
          :min="0"
          :step="0.001"
          suffix=" m"
          :integer="false"
          :default-value="0.001"
          @change="on('Distance')"
        />
        <BuiDropdown label="Limit Method" :items="['None', 'Angle', 'All']" v-model="limitMethod" @change="on('Limit Method')" />
      </BuiPanel>
    </template>

    <template v-else-if="kind === 'Mirror'">
      <BuiEnumRow label="Axis" :items="['X', 'Y', 'Z', 'XY', 'YZ', 'XZ']" v-model="mirrorAxis" @change="on('Axis')" />
      <BuiCheckbox label="Mirror U" v-model="mirrorU" @change="on('Mirror U')" />
      <BuiCheckbox label="Mirror V" v-model="mirrorV" @change="on('Mirror V')" />
      <BuiCheckbox label="Clipping" v-model="clipping" @change="on('Clipping')" />
      <BuiCheckbox label="Merge" v-model="mirrorMerge" @change="on('Merge')" />
      <BuiNumberField
        label="Merge Distance"
        v-model="mergeDistance"
        :min="0"
        :step="0.001"
        suffix=" m"
        :integer="false"
        :default-value="0.001"
        @change="on('Merge Distance')"
      />
    </template>

    <template v-else-if="kind === 'Solidify'">
      <BuiNumberField
        label="Thickness"
        v-model="thickness"
        :min="0"
        :step="0.005"
        suffix=" m"
        :integer="false"
        :default-value="0.01"
        @change="on('Thickness')"
      />
      <BuiNumberSlider label="Offset" v-model="offset" :min="-1" :max="1" :step="0.05" @change="on('Offset')" />
      <BuiCheckbox label="Even Thickness" v-model="evenThickness" @change="on('Even Thickness')" />
      <BuiCheckbox label="Rim" v-model="rim" @change="on('Rim')" />
    </template>

    <template v-else>
      <BuiLabel :text="`${kind} modifier panel`" />
    </template>
  </BuiPanel>
</template>
