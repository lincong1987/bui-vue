<script setup lang="ts">
import { inject, onBeforeUnmount, onMounted, ref, watch } from "vue";
import BuiIcon from "./BuiIcon.vue";
import BuiPanelGroup from "./BuiPanelGroup.vue";
import { PANEL_GROUP_KEY, type BuiPanelApi } from "../core/groups";
import { setStatus } from "../core/runtime";

const props = withDefaults(
  defineProps<{
    title: string;
    panelId?: string;
    defaultCollapsed?: boolean;
    collapsed?: boolean;
    iconName?: string | null;
    description?: string;
  }>(),
  { panelId: "", defaultCollapsed: false, collapsed: undefined, iconName: null, description: "" },
);

const emit = defineEmits<{
  (e: "update:collapsed", v: boolean): void;
  (e: "toggle", v: boolean): void;
  (e: "reorder", title: string): void;
}>();

const group = inject<any>(PANEL_GROUP_KEY, null);
const rootEl = ref<HTMLElement | null>(null);
const isCollapsed = ref(props.collapsed ?? props.defaultCollapsed ?? false);
const noAnim = ref(false);

watch(
  () => props.collapsed,
  (v) => {
    if (v !== undefined) isCollapsed.value = v;
  },
);

function setCollapsed(v: boolean, { animate = true, notify = true }: { animate?: boolean; notify?: boolean } = {}) {
  const next = Boolean(v);
  if (!animate) {
    noAnim.value = true;
    isCollapsed.value = next;
    requestAnimationFrame(() => (noAnim.value = false));
  } else {
    isCollapsed.value = next;
  }
  if (notify) {
    emit("update:collapsed", next);
    emit("toggle", next);
  }
}

function onHeadClick(e: MouseEvent) {
  const target = e.target as Element;
  if (target.closest(".panel-grip") || target.closest(".checkbox-widget")) return;
  const btn = target.closest("button");
  if (btn && !btn.closest(".panel-chevron")) return;
  if (e.ctrlKey || e.metaKey) {
    if (group && props.panelId) group.collapseOthers(props.panelId);
    setCollapsed(false);
    setStatus(`Solo: ${props.title}`);
    return;
  }
  setCollapsed(!isCollapsed.value);
  setStatus(`${props.title} ${isCollapsed.value ? "collapsed" : "expanded"}`);
}

function onGripDown(e: PointerEvent) {
  if (e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  const panelEl = rootEl.value;
  const container = panelEl?.parentElement;
  if (!panelEl || !container || !props.panelId) return;
  panelEl.classList.add("dragging");
  document.body.classList.add("reordering");
  const groupEls = [...container.children].filter((el) => el.classList.contains("panel")) as HTMLElement[];
  let targetEl: HTMLElement | null = null;
  let after = false;

  const move = (ev: PointerEvent) => {
    targetEl = null;
    for (const el of groupEls) {
      if (el === panelEl) continue;
      const r = el.getBoundingClientRect();
      if (ev.clientY >= r.top && ev.clientY <= r.bottom) {
        targetEl = el;
        after = ev.clientY > r.top + r.height / 2;
        break;
      }
    }
  };
  const up = () => {
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerup", up);
    panelEl.classList.remove("dragging");
    document.body.classList.remove("reordering");
    if (targetEl) {
      const targetId = targetEl.dataset.panelId || "";
      if (targetId && group) group.move(props.panelId, targetId, after);
      setStatus(`Reordered: ${props.title}`);
      emit("reorder", props.title);
    }
  };
  document.addEventListener("pointermove", move);
  document.addEventListener("pointerup", up);
}

const api: BuiPanelApi & Record<string, any> = {
  setCollapsed,
  get collapsed() {
    return isCollapsed.value;
  },
  el: rootEl,
};

onMounted(() => {
  if (rootEl.value) {
    (rootEl.value as any).__panelApi = api;
    if (group && props.panelId) group.register(props.panelId, api);
  }
});
onBeforeUnmount(() => {
  if (group && props.panelId) group.unregister(props.panelId);
});
defineExpose(api);
</script>

<template>
  <section
    ref="rootEl"
    class="panel"
    :class="{ collapsed: isCollapsed, 'no-anim': noAnim }"
    data-panel="1"
    :data-panel-id="panelId || undefined"
    :data-tip="description || null"
  >
    <div class="panel-head" :aria-expanded="!isCollapsed" @click="onHeadClick">
      <span class="panel-head-left">
        <span class="panel-chevron"><BuiIcon name="chevronDown" :size="12" /></span>
        <BuiIcon v-if="iconName" :name="iconName" :size="14" />
        <span class="panel-title">{{ title }}</span>
      </span>
      <span class="panel-head-right">
        <slot name="header-extra" />
        <span class="panel-grip" data-tip="Drag to reorder" @pointerdown="onGripDown"><BuiIcon name="grip" :size="12" /></span>
      </span>
    </div>
    <div class="panel-body-wrap">
      <div class="panel-body">
        <BuiPanelGroup class="panel-group-inner">
          <slot />
        </BuiPanelGroup>
      </div>
    </div>
  </section>
</template>
