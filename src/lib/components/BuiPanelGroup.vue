<script lang="ts">
import {
  cloneVNode, Comment, Fragment, Text, defineComponent, h, provide, ref, useAttrs, useSlots, watch,
  type VNode,
} from "vue";
import { PANEL_GROUP_KEY } from "../core/groups";

function panelIdOf(v: any): string {
  const p = v?.props;
  if (!p) return "";
  const id = p.panelId ?? p["panel-id"];
  return typeof id === "string" ? id : "";
}

function isPanelVNode(v: any): boolean {
  return !!v && typeof v === "object" && !!panelIdOf(v);
}

function flattenNodes(nodes: any[], out: VNode[] = []): VNode[] {
  for (const n of nodes) {
    if (!n) continue;
    if (Array.isArray(n)) {
      flattenNodes(n, out);
      continue;
    }
    if (n.type === Fragment) {
      flattenNodes(n.children as any[], out);
      continue;
    }
    if (n.type === Comment) continue;
    if (n.type === Text) {
      if (String(n.children ?? "").trim() !== "") out.push(n);
      continue;
    }
    out.push(n);
  }
  return out;
}

/**
 * A vertical group of BuiPanel components. Panels with a `panel-id` can be
 * reordered by dragging their grip; Ctrl+clicking a panel header soloes it
 * (every sibling in the group collapses). The default slot may also contain
 * ordinary content: only panel VNodes are sorted.
 */
export default defineComponent({
  name: "BuiPanelGroup",
  inheritAttrs: false,
  props: {
    order: { type: Array as () => string[], default: undefined },
  },
  emits: ["update:order"],
  setup(props, { emit }) {
    const slots = useSlots();
    const attrs = useAttrs();
    const order = ref<string[]>(props.order ? [...props.order] : []);
    watch(
      () => props.order,
      (v) => {
        if (v) order.value = [...v];
      },
    );

    const panels = new Map<string, any>();

    function slotPanels(): VNode[] {
      return flattenNodes(slots.default?.() || []).filter(isPanelVNode);
    }

    function effectiveOrder(): string[] {
      const ids = slotPanels().map(panelIdOf);
      const cur = (props.order ? [...props.order] : [...order.value]).filter((id) => ids.includes(id));
      for (const id of ids) if (!cur.includes(id)) cur.push(id);
      return cur;
    }

    const api = {
      register(id: string, panelApi: any) {
        if (id) panels.set(id, panelApi);
      },
      unregister(id: string) {
        if (id) panels.delete(id);
      },
      collapseOthers(sourceId: string) {
        for (const [id, p] of panels) {
          if (id !== sourceId) p.setCollapsed?.(true);
        }
      },
      move(sourceId: string, targetId: string, after: boolean) {
        const ids = slotPanels().map(panelIdOf);
        const cur = effectiveOrder().filter((id) => ids.includes(id));
        const si = cur.indexOf(sourceId);
        if (si < 0) return;
        cur.splice(si, 1);
        let ti = cur.indexOf(targetId);
        if (ti < 0) ti = cur.length - 1;
        if (after) ti += 1;
        cur.splice(Math.max(0, Math.min(cur.length, ti)), 0, sourceId);
        if (props.order) emit("update:order", cur);
        else order.value = cur;
      },
    };
    provide(PANEL_GROUP_KEY, api);

    return () => {
      const flat = flattenNodes(slots.default?.() || []);
      const eff = effectiveOrder();
      const panelNodes = flat.filter(isPanelVNode);
      const sorted = [...panelNodes].sort(
        (a, b) => eff.indexOf(panelIdOf(a)) - eff.indexOf(panelIdOf(b)),
      );
      let pi = 0;
      const out = flat.map((n) => {
        if (!isPanelVNode(n)) return n;
        const id = panelIdOf(n);
        return cloneVNode(sorted[pi++] || n, { key: `panel-${id}` });
      });
      return h(
        "div",
        { ...attrs, class: ["panel-group", (attrs as any).class] },
        out,
      );
    };
  },
});
</script>
