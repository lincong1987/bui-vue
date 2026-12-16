<script setup lang="ts">
import BuiCheckbox from "./BuiCheckbox.vue";
defineOptions({ inheritAttrs: false });
</script>

<template>
  <BuiCheckbox v-bind="$attrs" toggle />
</template>
