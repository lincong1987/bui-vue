// Drag-painting across checkboxes (Blender: drag across checkboxes to set them
// all). Module-level so any BuiCheckbox on the page can join the same paint
// scope (closest .paint-scope or document.body).

import { undoStack, setStatus } from "./runtime";

interface PaintBox {
  getValue: () => boolean;
  setValue: (v: boolean, opts?: { recordUndo?: boolean; silent?: boolean }) => void;
  el: HTMLElement;
}

let paintState: { scope: Element; target: boolean; changes: Map<PaintBox, { box: PaintBox; old: boolean; now: boolean }> } | null = null;

const boxMap = new WeakMap<Element, PaintBox>();
let installed = false;
let idCounter = 0;

function ensureListeners() {
  if (installed) return;
  installed = true;
  document.addEventListener("pointermove", (e) => {
    if (!paintState) return;
    if (!(e.buttons & 1)) {
      finishPaint();
      return;
    }
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest(".checkbox-widget");
    if (!el || !paintState.scope.contains(el)) return;
    const box = boxMap.get(el);
    if (!box) return;
    applyPaint(box);
  });
  document.addEventListener("pointerup", () => finishPaint());
}

function applyPaint(box: PaintBox) {
  if (!paintState) return;
  if (box.getValue() === paintState.target) return;
  const old = box.getValue();
  box.setValue(paintState.target, { recordUndo: false, silent: true });
  if (!paintState.changes.has(box)) {
    paintState.changes.set(box, { box, old, now: paintState.target });
  }
}

function finishPaint() {
  if (!paintState) return;
  const changes = [...paintState.changes.values()];
  paintState = null;
  if (!changes.length) return;
  undoStack.push({
    key: "paint-" + ++idCounter,
    label: "Change checkboxes",
    undo: () => changes.forEach((c) => c.box.setValue(c.old, { recordUndo: false })),
    redo: () => changes.forEach((c) => c.box.setValue(c.now, { recordUndo: false })),
  });
  setStatus(changes.length > 1 ? `Set ${changes.length} checkboxes` : "Toggled checkbox");
}

export function registerBox(el: HTMLElement, box: PaintBox) {
  boxMap.set(el, box);
  ensureListeners();
}

export function unregisterBox(el: HTMLElement) {
  boxMap.delete(el);
}

export function beginPaint(scope: Element, box: PaintBox) {
  paintState = { scope, target: !box.getValue(), changes: new Map() };
  applyPaint(box);
}
