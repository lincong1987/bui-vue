// @ts-nocheck
// Blender's color picker: HSV hue/saturation wheel + value strip, RGB/HSV/HSL
// sliders, hex field and eyedropper. Opens as a layer anchored to a swatch.

import { h, pushLayer, removeLayer, setStatus, clamp } from "./runtime";
import { svgEl } from "./icons";

export function hsvToRgb(hv, s, v) {
  const i = Math.floor(hv * 6);
  const f = hv * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  switch (((i % 6) + 6) % 6) {
    case 0: return [v, t, p];
    case 1: return [q, v, p];
    case 2: return [p, v, t];
    case 3: return [p, q, v];
    case 4: return [t, p, v];
    default: return [v, p, q];
  }
}

export function rgbToHsv(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let hv = 0;
  if (d !== 0) {
    if (max === r) hv = ((g - b) / d) % 6;
    else if (max === g) hv = (b - r) / d + 2;
    else hv = (r - g) / d + 4;
    hv /= 6;
    if (hv < 0) hv += 1;
  }
  const s = max === 0 ? 0 : d / max;
  return { h: hv, s, v: max };
}

export function rgbToHsl(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  let hval = 0;
  let sval = 0;
  if (d !== 0) {
    sval = d / (1 - Math.abs(2 * l - 1));
    if (max === r) hval = ((g - b) / d) % 6;
    else if (max === g) hval = (b - r) / d + 2;
    else hval = (r - g) / d + 4;
    hval /= 6;
    if (hval < 0) hval += 1;
  }
  return { h: hval, s: sval, l };
}

export function hslToRgb(hv, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = hv * 6;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let rgb;
  if (hp < 1) rgb = [c, x, 0];
  else if (hp < 2) rgb = [x, c, 0];
  else if (hp < 3) rgb = [0, c, x];
  else if (hp < 4) rgb = [0, x, c];
  else if (hp < 5) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const m = l - c / 2;
  return rgb.map((v) => clamp(v + m, 0, 1));
}

function toHex(rgb) {
  return (
    "#" +
    rgb
      .slice(0, 3)
      .map((v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function parseHex(text) {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(text.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgbaCss(rgb, alpha) {
  return `rgba(${Math.round(rgb[0] * 255)},${Math.round(rgb[1] * 255)},${Math.round(rgb[2] * 255)},${alpha})`;
}

export function openColorPicker({ anchor, value = [1, 1, 1, 1], alpha = true, onChange = null }: any = {}) {
  let [r0, g0, b0, a0] = value;
  const hsv = rgbToHsv(r0, g0, b0);
  let H = hsv.h;
  let S = hsv.s;
  let V = hsv.v;
  let A = alpha ? a0 : 1;
  let mode = "HSV";
  let closed = false;
  let picking = false;

  const W = 176;
  const STRIP_W = 18;
  const wheelCanvas = h("canvas", { class: "cp-wheel", width: W * 2, height: W * 2 });
  const stripCanvas = h("canvas", { class: "cp-strip", width: STRIP_W * 2, height: W * 2 });
  const preview = h("div", { class: "cp-preview" });
  const tabsBar = h("div", { class: "cp-tabs" });
  const slidersEl = h("div", { class: "cp-sliders" });
  const hexInput = h("input", { class: "cp-hex-input", type: "text", spellcheck: "false", value: toHex([r0, g0, b0]) });
  const dropperBtn = h("button", { class: "icon-btn cp-dropper", type: "button", "data-tip": "Eyedropper" }, svgEl("dropper", 14));

  const panel = h("div", { class: "color-picker" },
    preview,
    h("div", { class: "cp-main" }, wheelCanvas, stripCanvas),
    tabsBar,
    slidersEl,
    h("div", { class: "cp-hex-row" }, h("span", { class: "cp-hex-label" }, "Hex:"), hexInput, dropperBtn),
  );

  // ---- cached wheel bitmap ---------------------------------------------------
  let wheelCache = null;
  function buildWheelCache() {
    const cache = document.createElement("canvas");
    cache.width = W * 2;
    cache.height = W * 2;
    const ctx = cache.getContext("2d");
    const img = ctx.createImageData(W * 2, W * 2);
    const r = W - 1;
    for (let y = 0; y < W * 2; y++) {
      for (let x = 0; x < W * 2; x++) {
        const dx = (x / 2 - W / 2) / r;
        const dy = (y / 2 - W / 2) / r;
        const dist = Math.hypot(dx, dy);
        const idx = (y * W * 2 + x) * 4;
        if (dist > 1.0) {
          img.data[idx + 3] = 0;
          continue;
        }
        const sat = Math.min(1, dist);
        // hue 0 (red) at the bottom, increasing clockwise
        let ang = Math.atan2(dy, dx) - Math.PI / 2;
        let hue = (ang / (Math.PI * 2)) % 1;
        if (hue < 0) hue += 1;
        const [rr, gg, bb] = hsvToRgb(hue, sat, 1);
        img.data[idx] = Math.round(rr * 255);
        img.data[idx + 1] = Math.round(gg * 255);
        img.data[idx + 2] = Math.round(bb * 255);
        img.data[idx + 3] = dist > 1 - 2 / r ? Math.round(((1 - dist) * r) / 2 * 255) : 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return cache;
  }

  function currentRgb() {
    return hsvToRgb(H, S, V);
  }

  function paintWheel() {
    if (!wheelCache) wheelCache = buildWheelCache();
    const ctx = wheelCanvas.getContext("2d");
    ctx.clearRect(0, 0, W * 2, W * 2);
    ctx.drawImage(wheelCache, 0, 0);
    const ang = H * Math.PI * 2 + Math.PI / 2;
    const r = (W - 1) * S;
    const cx = W;
    const cy = W;
    const mx = cx + Math.cos(ang) * r;
    const my = cy + Math.sin(ang) * r;
    ctx.beginPath();
    ctx.arc(mx, my, 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(0,0,0,0.8)";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, W - 3, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function paintStrip() {
    const ctx = stripCanvas.getContext("2d");
    const w = STRIP_W * 2;
    const hgt = W * 2;
    const hueRgb = hsvToRgb(H, 1, 1);
    const grad = ctx.createLinearGradient(0, 0, 0, hgt);
    grad.addColorStop(0, rgbaCss(hueRgb, 1));
    grad.addColorStop(0.5, rgbaCss(hsvToRgb(H, S, 0.5), 1));
    grad.addColorStop(1, "#000000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, hgt);
    const my = (1 - V) * (hgt - 4) + 2;
    ctx.beginPath();
    ctx.moveTo(0, my);
    ctx.lineTo(w, my);
    ctx.strokeStyle = "rgba(0,0,0,0.8)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  function paintPreview() {
    const rgb = currentRgb();
    preview.style.background = `
      linear-gradient(${rgbaCss(rgb, A)}, ${rgbaCss(rgb, A)}),
      repeating-conic-gradient(#8b8b8b 0% 25%, #c9c9c9 0% 50%) 50% / 12px 12px`;
  }

  // ---- slider rows -----------------------------------------------------------

  function channels() {
    const rgb = currentRgb();
    if (mode === "RGB") {
      return [
        { key: "r", label: "R", value: rgb[0], set: (v) => setFromRgb([v, rgb[1], rgb[2]]) },
        { key: "g", label: "G", value: rgb[1], set: (v) => setFromRgb([rgb[0], v, rgb[2]]) },
        { key: "b", label: "B", value: rgb[2], set: (v) => setFromRgb([rgb[0], rgb[1], v]) },
        ...(alpha ? [{ key: "a", label: "A", value: A, set: (v) => { A = v; } }] : []),
      ];
    }
    if (mode === "HSL") {
      const hsl = rgbToHsl(...rgb);
      return [
        { key: "h", label: "H", value: hsl.h, set: (v) => setFromHsl(v, hsl.s, hsl.l) },
        { key: "s", label: "S", value: hsl.s, set: (v) => setFromHsl(hsl.h, v, hsl.l) },
        { key: "l", label: "L", value: hsl.l, set: (v) => setFromHsl(hsl.h, hsl.s, v) },
        ...(alpha ? [{ key: "a", label: "A", value: A, set: (v) => { A = v; } }] : []),
      ];
    }
    return [
      { key: "h", label: "H", value: H, set: (v) => { H = v; } },
      { key: "s", label: "S", value: S, set: (v) => { S = v; } },
      { key: "v", label: "V", value: V, set: (v) => { V = v; } },
      ...(alpha ? [{ key: "a", label: "A", value: A, set: (v) => { A = v; } }] : []),
    ];
  }

  function setFromRgb(rgb) {
    const next = rgbToHsv(...rgb);
    if (next.s > 0) H = next.h;
    S = next.s;
    V = next.v;
  }
  function setFromHsl(hv, s, l) {
    const rgb = hslToRgb(hv, s, l);
    const next = rgbToHsv(...rgb);
    if (next.s > 0) H = next.h;
    S = next.s;
    V = next.v;
  }

  function emit() {
    const rgb = currentRgb();
    onChange?.([rgb[0], rgb[1], rgb[2], A], false);
  }

  let sliderRows = [];

  function refreshSliderValues() {
    const live = channels();
    for (const row of sliderRows) {
      const ch = live.find((c) => c.key === row.key);
      if (!ch) continue;
      row.fill.style.width = `${clamp(ch.value, 0, 1) * 100}%`;
      row.valEl.textContent = ch.value.toFixed(3);
    }
  }

  function paintSliders() {
    slidersEl.replaceChildren();
    sliderRows = [];
    for (const ch of channels()) {
      const fill = h("div", { class: "cp-slider-fill" });
      fill.style.width = `${clamp(ch.value, 0, 1) * 100}%`;
      const valEl = h("span", { class: "cp-slider-value" }, ch.value.toFixed(3));
      const track = h("div", { class: "cp-slider-track", "data-channel": ch.key }, fill,
        h("span", { class: "cp-slider-label" }, ch.label), valEl);
      sliderRows.push({ key: ch.key, fill, valEl });
      let dragging = false;
      const apply = (e) => {
        const rect = track.getBoundingClientRect();
        const v = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        ch.set(v);
        refreshSliderValues();
        paintPreview();
        paintWheel();
        paintStrip();
        hexInput.value = toHex(currentRgb());
        emit();
      };
      track.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        dragging = true;
        track.setPointerCapture?.(e.pointerId);
        apply(e);
      });
      track.addEventListener("pointermove", (e) => {
        if (dragging) apply(e);
      });
      const stop = () => { dragging = false; };
      track.addEventListener("pointerup", stop);
      track.addEventListener("pointercancel", stop);
      slidersEl.append(track);
    }
  }

  function paintTabs() {
    tabsBar.replaceChildren();
    for (const name of ["RGB", "HSV", "HSL"]) {
      const btn = h("button", { class: `cp-tab${mode === name ? " active" : ""}`, type: "button" }, name);
      btn.addEventListener("click", () => {
        mode = name;
        paintTabs();
        paintSliders();
      });
      tabsBar.append(btn);
    }
  }

  function paintAll() {
    paintPreview();
    paintWheel();
    paintStrip();
    paintSliders();
    hexInput.value = toHex(currentRgb());
    hexInput.classList.remove("invalid");
  }

  // ---- wheel / strip pointer --------------------------------------------------

  function wheelEvent(e) {
    const rect = wheelCanvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * W;
    const dx = x - W / 2;
    const dy = y - W / 2;
    const R = W / 2 - 1;
    S = clamp(Math.hypot(dx, dy) / R, 0, 1);
    let ang = Math.atan2(dy, dx) - Math.PI / 2;
    let hue = (ang / (Math.PI * 2)) % 1;
    if (hue < 0) hue += 1;
    H = hue;
  }

  function stripEvent(e) {
    const rect = stripCanvas.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * W;
    V = clamp(1 - y / (W - 1), 0, 1);
  }

  function bindCanvas(canvas, handler) {
    let dragging = false;
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || picking) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      canvas.setPointerCapture?.(e.pointerId);
      handler(e);
      paintAll();
      emit();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      handler(e);
      paintAll();
      emit();
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });
  }
  bindCanvas(wheelCanvas, wheelEvent);
  bindCanvas(stripCanvas, stripEvent);

  // ---- hex / eyedropper --------------------------------------------------------

  hexInput.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      const rgb = parseHex(hexInput.value);
      if (rgb) {
        setFromRgb(rgb);
        paintAll();
        emit();
        setStatus(`Hex ${toHex(rgb)}`);
      } else {
        hexInput.classList.add("invalid");
      }
    } else if (e.key === "Escape") {
      hexInput.value = toHex(currentRgb());
      hexInput.blur();
    }
  });
  hexInput.addEventListener("blur", () => {
    hexInput.value = toHex(currentRgb());
    hexInput.classList.remove("invalid");
  });

  function stopPicking() {
    picking = false;
    document.body.classList.remove("cp-picking");
    document.removeEventListener("pointerdown", onPickColor, true);
  }

  function onPickColor(e) {
    if (!picking) return;
    e.preventDefault();
    e.stopPropagation();
    let node = document.elementFromPoint(e.clientX, e.clientY);
    let rgb = null;
    while (node && node !== document.documentElement) {
      const bg = getComputedStyle(node).backgroundColor;
      const m = /rgba?\(([^)]+)\)/.exec(bg);
      if (m) {
        const parts = m[1].split(",").map((s) => parseFloat(s.trim()));
        if (parts.length >= 3 && (parts.length < 4 || parts[3] > 0)) {
          rgb = [parts[0] / 255, parts[1] / 255, parts[2] / 255];
          break;
        }
      }
      node = node.parentElement;
    }
    stopPicking();
    if (rgb) {
      setFromRgb(rgb);
      A = 1;
      paintAll();
      emit();
      setStatus(`Picked ${toHex(rgb)}`);
    }
    removeLayer(layer);
  }

  dropperBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (picking) {
      stopPicking();
      return;
    }
    picking = true;
    document.body.classList.add("cp-picking");
    setStatus("Sample a color from the screen");
    document.addEventListener("pointerdown", onPickColor, true);
  });

  // ---- assemble / position ----------------------------------------------------

  paintTabs();
  paintAll();

  const layer = pushLayer(panel, {
    anchor,
    onClose: () => {
      closed = true;
      stopPicking();
    },
  });

  requestAnimationFrame(() => {
    const rect = anchor?.getBoundingClientRect();
    let x = rect ? rect.left - 4 : (window.innerWidth - panel.offsetWidth) / 2;
    let y = rect ? rect.bottom + 6 : 80;
    if (rect && y + panel.offsetHeight > window.innerHeight - 8) {
      y = Math.max(8, rect.top - panel.offsetHeight - 6);
    }
    x = clamp(x, 8, Math.max(8, window.innerWidth - panel.offsetWidth - 8));
    y = clamp(y, 8, Math.max(8, window.innerHeight - panel.offsetHeight - 8));
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
  });
  panel.style.left = "-9999px";
  panel.style.top = "-9999px";

  return {
    el: panel,
    close: () => {
      if (!closed) removeLayer(layer);
    },
    getValue: () => {
      const rgb = currentRgb();
      return [rgb[0], rgb[1], rgb[2], A];
    },
  };
}
