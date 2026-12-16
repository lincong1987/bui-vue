<script setup lang="ts">
import { openMenu, getOpenBarOwner } from "../core/menu";
import { setStatus, shouldSuppressClick, closeAllLayers, layers } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    menus?: { label: string; items: any[] }[];
  }>(),
  { menus: () => [] },
);

const bar = {};

function openFor(menu: { label: string; items: any[] }, btn: HTMLElement) {
  const rect = btn.getBoundingClientRect();
  openMenu({
    anchor: btn,
    x: rect.left,
    y: rect.bottom + 1,
    width: 250,
    items: menu.items,
    onPick: (leaf: any) => {
      if (typeof leaf.action === "function") leaf.action();
      else if (leaf.label) setStatus(leaf.label);
    },
    searchable: true,
    className: "menu-bar",
    bar,
  });
}

function onBtnClick(menu: { label: string; items: any[] }, e: MouseEvent) {
  const btn = e.currentTarget as HTMLElement;
  if (shouldSuppressClick(btn)) return;
  openFor(menu, btn);
  btn.classList.add("open");
  setTimeout(() => btn.classList.remove("open"), 50);
}

function onBtnEnter(menu: { label: string; items: any[] }, e: PointerEvent) {
  if (getOpenBarOwner() === bar) {
    const btn = e.currentTarget as HTMLElement;
    const top = layers[layers.length - 1];
    if (top && top.anchor === btn) return;
    closeAllLayers();
    openFor(menu, btn);
  }
}
</script>

<template>
  <div class="menubar">
    <button
      v-for="menu in menus"
      :key="menu.label"
      class="menubar-btn"
      type="button"
      :data-menu="menu.label"
      @click="onBtnClick(menu, $event)"
      @pointerenter="onBtnEnter(menu, $event)"
    >
      {{ menu.label }}
    </button>
  </div>
</template>
