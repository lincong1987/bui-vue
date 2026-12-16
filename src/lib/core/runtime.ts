// Shared runtime for the Vue components: undo/redo, clipboard, status bus,
// tooltips, floating-layer stack, modal dialogs and global Blender shortcuts.

import { ref } from "vue";
import { svgEl } from "./icons";
import { clamp } from "./format";

export function h(tag, attrs: Record<string, any> = {}, ...children: any[]) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "html") el.innerHTML = v;
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "data" && typeof v === "object") {
      for (const [dk, dv] of Object.entries(v)) (el.dataset as any)[dk] = dv;
    } else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, String(v));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

// -- status bar --------------------------------------------------------------

export const statusText = ref("");

export function setStatus(text: string, kind = "") {
  statusText.value = text;
  const el = document.querySelector("#status-msg");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("warn", kind === "warn");
  el.classList.toggle("err", kind === "err");
  (el as HTMLElement).dataset.value = text;
}

// -- clipboard ---------------------------------------------------------------

export const clipboard: { value: any } = { value: undefined };

// -- undo / redo -------------------------------------------------------------

export const undoStack = {
  entries: [] as any[],
  redoEntries: [] as any[],
  limit: 200,
  push(entry: any, merge = false) {
    if (merge && this.entries.length) {
      const top = this.entries[this.entries.length - 1];
      if (top.key && top.key === entry.key) {
        top.newValue = entry.newValue;
        top.redo = entry.redo;
        this.redoEntries.length = 0;
        return;
      }
    }
    this.entries.push(entry);
    if (this.entries.length > this.limit) this.entries.shift();
    this.redoEntries.length = 0;
  },
  undo() {
    const e = this.entries.pop();
    if (!e) {
      setStatus("Nothing to undo");
      return false;
    }
    e.undo();
    this.redoEntries.push(e);
    setStatus(`Undo: ${e.label || "edit"}`);
    return true;
  },
  redo() {
    const e = this.redoEntries.pop();
    if (!e) {
      setStatus("Nothing to redo");
      return false;
    }
    e.redo();
    this.entries.push(e);
    setStatus(`Redo: ${e.label || "edit"}`);
    return true;
  },
  clear() {
    this.entries.length = 0;
    this.redoEntries.length = 0;
  },
};

// -- floating layers ---------------------------------------------------------

export const layers: any[] = [];

export function layerRoot(): HTMLElement {
  let root = document.getElementById("layers");
  if (!root) {
    root = document.createElement("div");
    root.id = "layers";
    document.body.appendChild(root);
  }
  return root;
}

export function pushLayer(el: HTMLElement, { anchor = null as any, onClose = null as any, dismissable = true } = {}) {
  layerRoot().appendChild(el);
  const layer = { el, anchor, onClose, dismissable };
  layers.push(layer);
  return layer;
}

export function removeLayer(layer: any) {
  if (!layer) return;
  const i = layers.indexOf(layer);
  if (i >= 0) layers.splice(i, 1);
  // Vue-owned layers (keepEl) unmount themselves when onClose flips their state.
  if (!layer.keepEl) layer.el?.remove();
  layer.onClose?.();
}

export function closeLayer(layer: any) {
  if (layer) removeLayer(layer);
}

export function closeTopLayer() {
  const layer = layers[layers.length - 1];
  if (layer && layer.dismissable) {
    removeLayer(layer);
    return true;
  }
  return false;
}

export function closeAllLayers() {
  while (layers.length) {
    removeLayer(layers[layers.length - 1]);
  }
}

export function layerContains(target: Node) {
  return layers.some((l) => l.el.contains(target));
}

let suppressedAnchor: any = null;
let suppressedAt = 0;
export function suppressNextClick(anchor: any) {
  suppressedAnchor = anchor;
  suppressedAt = performance.now();
}
export function shouldSuppressClick(anchor: any) {
  if (suppressedAnchor === anchor && performance.now() - suppressedAt < 600) {
    suppressedAnchor = null;
    return true;
  }
  return false;
}

// -- tooltip -----------------------------------------------------------------

let tooltipEl: HTMLElement | null = null;
let tipTimer: any = null;
let tooltipInstalled = false;

export function ensureTooltip() {
  if (tooltipEl && document.body.contains(tooltipEl)) return;
  tooltipEl = document.getElementById("tooltip");
  if (!tooltipEl) {
    tooltipEl = document.createElement("div");
    tooltipEl.id = "tooltip";
    document.body.appendChild(tooltipEl);
  }
  if (tooltipInstalled) return;
  tooltipInstalled = true;
  document.addEventListener("pointerover", (e) => {
    const target = (e.target as Element)?.closest?.("[data-tip]") as HTMLElement | null;
    if (!target) return;
    clearTimeout(tipTimer);
    const text = target.dataset.tip;
    tipTimer = setTimeout(() => {
      if (!tooltipEl) return;
      tooltipEl.textContent = text || "";
      tooltipEl.style.display = "block";
      const rect = target.getBoundingClientRect();
      const tw = tooltipEl.offsetWidth;
      const th = tooltipEl.offsetHeight;
      let x = rect.left + rect.width / 2 - tw / 2;
      let y = rect.bottom + 6;
      x = Math.max(4, Math.min(window.innerWidth - tw - 4, x));
      if (y + th > window.innerHeight - 4) y = rect.top - th - 6;
      tooltipEl.style.left = `${x}px`;
      tooltipEl.style.top = `${y}px`;
    }, 500);
  });
  document.addEventListener("pointerout", (e) => {
    if ((e.target as Element)?.closest?.("[data-tip]")) {
      clearTimeout(tipTimer);
      if (tooltipEl) tooltipEl.style.display = "none";
    }
  });
  document.addEventListener("pointerdown", () => {
    clearTimeout(tipTimer);
    if (tooltipEl) tooltipEl.style.display = "none";
  });
}

// -- Blender-style modal dialog -----------------------------------------------

export function openDialog({ title, body, buttons = [{ label: "OK", primary: true } as any] }: { title: string; body: any; buttons?: any[] }) {
  const box = h("div", { class: "dialog" },
    h("div", { class: "dialog-head" },
      h("span", { class: "dialog-title" }, title),
      h("button", { class: "icon-btn dialog-close", "data-action": "close" }, svgEl("close", 14)),
    ),
    h("div", { class: "dialog-body" }, body),
    h("div", { class: "dialog-foot" },
      ...buttons.map((b) => h("button", {
        class: `btn ${b.primary ? "primary" : ""}`,
        "data-action": b.label,
      }, b.label)),
    ),
  );
  const wrap = h("div", { class: "dialog-backdrop" }, box);
  const layer = pushLayer(wrap, { dismissable: true });
  const close = () => closeLayer(layer);
  wrap.addEventListener("pointerdown", (e) => {
    if (e.target === wrap) close();
  });
  box.querySelector("[data-action='close']")?.addEventListener("click", close);
  for (const b of buttons) {
    box.querySelector(`[data-action="${b.label}"]`)?.addEventListener("click", () => {
      b.onClick?.();
      close();
    });
  }
  return { close, el: box };
}

// -- focusable traversal -----------------------------------------------------

export function focusablesIn(root: Document | HTMLElement = document): HTMLElement[] {
  return [...root.querySelectorAll("[data-focusable='1']")].filter((el: any) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && el.offsetParent !== null;
  }) as HTMLElement[];
}

// -- global shortcuts & layer dismissal --------------------------------------

function isTypingTarget(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
}

function hoveredNumber(): any {
  const el = document.querySelector(".num-control:hover") as any;
  return el?.__widget || null;
}

export interface GlobalShortcutOptions {
  onSearch?: () => void;
  onPie?: (x: number, y: number) => void;
  getSearchCommands?: () => any[];
  onPickSearch?: (cmd: any) => void;
}

/**
 * Installs the global interaction rules once: F3 search, Q pie, Ctrl+Z/Ctrl+Y,
 * Ctrl+C/V/`-`/Backspace on the hovered number field, Escape on layers, and
 * closing floating layers on outside pointerdown. Call from your app root and
 * invoke the returned cleanup when unmounting.
 */
export function installBuiShortcuts(opts: GlobalShortcutOptions = {}) {
  ensureTooltip();
  const lastMouse = { x: Math.round(window.innerWidth / 2), y: Math.round(window.innerHeight / 2) };

  const onPointerMove = (e: PointerEvent) => {
    lastMouse.x = e.clientX;
    lastMouse.y = e.clientY;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!layers.length) return;
    if (document.body.classList.contains("cp-picking")) return;
    let keep = -1;
    for (let i = layers.length - 1; i >= 0; i--) {
      if (layers[i].el.contains(e.target as Node)) {
        keep = i;
        break;
      }
    }
    if (keep >= 0) {
      const above = layers.slice(keep + 1);
      const anchorHit = above.find((l) => l.anchor && l.anchor.contains(e.target as Node));
      if (anchorHit) suppressNextClick(anchorHit.anchor);
      while (layers.length > keep + 1) removeLayer(layers.pop());
      return;
    }
    const anchorHit = layers.find((l) => l.anchor && (l.anchor === e.target || l.anchor.contains(e.target as Node)));
    if (anchorHit) suppressNextClick(anchorHit.anchor);
    while (layers.length) removeLayer(layers.pop());
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (isTypingTarget(e)) return;
    if (layers.length) {
      if (e.key === "Escape") {
        if (closeTopLayer()) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
      return;
    }
    const ctrl = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (ctrl && key === "z") {
      e.preventDefault();
      if (e.shiftKey) undoStack.redo();
      else undoStack.undo();
      return;
    }
    if (ctrl && key === "y") {
      e.preventDefault();
      undoStack.redo();
      return;
    }
    if (e.key === "F3" && opts.onSearch) {
      e.preventDefault();
      opts.onSearch();
      return;
    }
    if (!ctrl && !e.altKey && !e.shiftKey && key === "q" && opts.onPie) {
      if (e.repeat) return;
      e.preventDefault();
      opts.onPie(lastMouse.x, lastMouse.y);
      return;
    }
    if (ctrl && key === "c") {
      const w = hoveredNumber();
      if (w) {
        e.preventDefault();
        w.copyValue(e.altKey);
      }
      return;
    }
    if (ctrl && key === "v") {
      const w = hoveredNumber();
      if (w) {
        e.preventDefault();
        w.pasteValue(e.altKey);
      }
      return;
    }
    if (e.key === "-" || e.key === "Minus") {
      const w = hoveredNumber();
      if (w && !w.editing) {
        e.preventDefault();
        w.negate();
      }
      return;
    }
    if (e.key === "Backspace") {
      const w = hoveredNumber();
      if (w && !w.editing) {
        e.preventDefault();
        w.reset();
      }
    }
  };

  document.addEventListener("pointermove", onPointerMove, true);
  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("keydown", onKeyDown);
  return () => {
    document.removeEventListener("pointermove", onPointerMove, true);
    document.removeEventListener("pointerdown", onPointerDown, true);
    document.removeEventListener("keydown", onKeyDown);
  };
}

export { clamp };
