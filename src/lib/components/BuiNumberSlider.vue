<script setup lang="ts">
import BuiNumberField from "./BuiNumberField.vue";
defineOptions({ inheritAttrs: false });
</script>

<template>
  <BuiNumberField v-bind="$attrs" slider />
</template>
