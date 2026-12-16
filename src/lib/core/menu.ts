// @ts-nocheck
// Blender menus: top menu bar (hover switches menus, type to search),
// dropdown/context menus, F3 operator search, and pie menus. Menu search is
// Blender's blenlib string_search via ./search.js (word initials, typo
// tolerance, recent picks first for short queries).

import {
  h, layers, pushLayer, removeLayer, closeAllLayers, setStatus,
  shouldSuppressClick,
} from "./runtime";
import { svgEl } from "./icons";
import { StringSearch } from "./search";

// Recent picks shared by every menu, like Blender's RecentCache.
const recentCache = new Map();
let recentClock = 0;
function rememberRecent(text) {
  recentClock += 1;
  recentCache.set(text, recentClock);
}

let openBarOwner = null;
let searchAlias = null;

/**
 * Registers a display-language alias for menu search (for example, a Chinese
 * label for an English item). Shared by menu bars, dropdowns and search palettes.
 */
export function setMenuSearchAlias(fn) {
  searchAlias = typeof fn === "function" ? fn : null;
}

function flattenLeaves(items, prefix = "", aliasPrefix = "", out = []) {
  for (const item of items) {
    if (!item || typeof item === "string" || item.separator || item.disabled) continue;
    const label = item.label || "";
    const alias = searchAlias ? searchAlias(label) : "";
    const aliasLabel = alias && alias !== label ? alias : label;
    if (item.submenu) {
      flattenLeaves(item.submenu, `${prefix}${label} \u25b8 `, `${aliasPrefix}${aliasLabel} \u25b8 `, out);
    } else {
      const text = `${prefix}${label}`;
      const aliasText = `${aliasPrefix}${aliasLabel}`;
      out.push({ item, text, alias: aliasText !== text ? aliasText : "" });
    }
  }
  return out;
}

function clampMenuPosition(el, x, y) {
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  const rect = el.getBoundingClientRect();
  let nx = x;
  let ny = y;
  if (rect.right > window.innerWidth - 6) nx = Math.max(6, window.innerWidth - rect.width - 6);
  if (rect.bottom > window.innerHeight - 6) ny = Math.max(6, window.innerHeight - rect.height - 6);
  el.style.left = `${nx}px`;
  el.style.top = `${ny}px`;
}

export function openMenu({
  anchor = null,
  x = 0,
  y = 0,
  width = null,
  items = [],
  onPick = null,
  searchable = true,
  alwaysSearch = false,
  placeholder = "Search",
  className = "",
  bar = null,
  rootLayer = null,
} = {}) {
  let query = "";
  let activeIndex = 0;
  let composing = false;
  let submenuLayer = null;
  let submenuAnchor = null;
  const el = h("div", { class: `menu-layer ${className}`.trim(), role: "menu" });
  if (width) el.style.width = `${width}px`;

  const searchRow = h("div", { class: "menu-search-row" },
    svgEl("search", 13),
    h("span", { class: "menu-search-text" }),
    h("span", { class: "menu-search-caret" }, ""));
  const listEl = h("div", { class: "menu-list" });
  el.append(searchRow, listEl);

  // A focused, visually hidden input lets IME composition (Chinese, Japanese,
  // Korean) and paste feed the Blender-style type-to-search query.
  const searchInput = searchable || alwaysSearch
    ? h("input", {
      class: "menu-search-input",
      type: "text",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      tabindex: "-1",
      "aria-label": placeholder,
    })
    : null;
  if (searchInput) {
    el.append(searchInput);
    searchInput.addEventListener("compositionstart", () => {
      composing = true;
    });
    searchInput.addEventListener("compositionend", () => {
      composing = false;
      setQuery(searchInput.value);
    });
    searchInput.addEventListener("input", () => {
      if (!composing) setQuery(searchInput.value);
    });
  }

  function setQuery(next) {
    query = next;
    activeIndex = 0;
    if (searchInput && searchInput.value !== query) searchInput.value = query;
    renderRows();
  }

  function closeSubmenu() {
    if (submenuLayer) {
      removeLayer(submenuLayer);
      submenuLayer = null;
      submenuAnchor = null;
    }
  }

  function currentLeaves() {
    if (query) {
      const leaves = flattenLeaves(items);
      const search = new StringSearch({ main: "last", recentCache });
      leaves.forEach((leaf) => search.add(leaf.alias ? `${leaf.text} ${leaf.alias}` : leaf.text, leaf, 0));
      return search
        .query(query)
        .map((entry) => ({ ...entry.data.item, __searchText: entry.data.text, __recentKey: entry.text }));
    }
    return null;
  }

  function pickLeaf(leaf, index) {
    const text = leaf.__searchText || leaf.label;
    if (leaf.__recentKey) {
      rememberRecent(leaf.__recentKey);
    } else {
      rememberRecent(text);
      const alias = searchAlias ? searchAlias(leaf.label) : "";
      if (alias && alias !== leaf.label) rememberRecent(`${leaf.label} ${alias}`);
    }
    const layer = rootLayer || layerForEl.get(el);
    closeSubmenu();
    if (layer) {
      const idx = layers.indexOf(layer);
      if (idx >= 0) {
        while (layers.length > idx) removeLayer(layers.pop());
      } else removeLayer(layer);
    }
    if (bar && openBarOwner === bar) openBarOwner = null;
    onPick?.(leaf, leaf.__index ?? index, text);
  }

  function openSubmenuFor(item, itemEl) {
    if (submenuAnchor === itemEl) return;
    closeSubmenu();
    const rect = itemEl.getBoundingClientRect();
    submenuAnchor = itemEl;
    submenuLayer = openMenu({
      anchor: itemEl,
      x: rect.right - 2,
      y: rect.top - 4,
      width: Math.max(rect.width, 180),
      items: item.submenu,
      onPick,
      searchable: false,
      className: "submenu",
      rootLayer: rootLayer || layerForEl.get(el),
    });
  }

  function renderRows() {
    listEl.replaceChildren();
    const searchLeaves = currentLeaves();
    searchRow.style.display = alwaysSearch || query ? "flex" : "none";
    searchRow.querySelector(".menu-search-text").textContent = query || placeholder;
    searchRow.classList.toggle("placeholder", !query);
    searchRow.querySelector(".menu-search-caret").textContent = query ? "\u258f" : "";

    let rows;
    if (searchLeaves) {
      rows = searchLeaves.map((leaf) => ({
        kind: "leaf",
        label: leaf.__searchText || leaf.label,
        shortcut: leaf.shortcut || "",
        checked: leaf.checked,
        icon: leaf.icon,
        leaf,
      }));
    } else {
      rows = items.map((item, i) => {
        if (item === "-" || item.separator) return { kind: "separator" };
        return {
          kind: item.submenu ? "submenu" : "leaf",
          label: item.label,
          shortcut: item.shortcut || "",
          checked: item.checked,
          disabled: item.disabled,
          icon: item.icon,
          leaf: item,
          index: i,
        };
      });
    }

    activeIndex = Math.min(activeIndex, Math.max(0, rows.length - 1));
    rows.forEach((row, i) => {
      if (row.kind === "separator") {
        listEl.append(h("div", { class: "menu-separator" }));
        return;
      }
      if (row.disabled) {
        listEl.append(h("div", { class: "menu-row disabled" },
          h("span", { class: "menu-check" }),
          h("span", { class: "menu-label" }, row.label)));
        return;
      }
      if (row.checked !== undefined && row.checked !== null && !searchLeaves) {
        // rendered below
      }
      const rowEl = h("div", {
        class: `menu-row${i === activeIndex ? " active" : ""}`,
        role: "menuitem",
        "data-index": i,
      },
      h("span", { class: "menu-check" }, row.checked ? svgEl("check", 12) : null),
      row.icon ? svgEl(row.icon, 13) : null,
      h("span", { class: "menu-label" }, row.label),
      row.shortcut ? h("span", { class: "menu-shortcut" }, row.shortcut) : null,
      row.kind === "submenu" ? h("span", { class: "menu-arrow" }, svgEl("chevronRight", 11)) : null,
      );
      rowEl.addEventListener("pointerenter", () => {
        if (activeIndex !== i) {
          activeIndex = i;
          highlight();
        }
        if (row.kind === "submenu") openSubmenuFor(row.leaf, rowEl);
        else closeSubmenu();
      });
      rowEl.addEventListener("click", (e) => {
        e.stopPropagation();
        if (row.kind === "submenu") {
          openSubmenuFor(row.leaf, rowEl);
        } else {
          pickLeaf(row.leaf, row.index ?? 0);
        }
      });
      listEl.append(rowEl);
    });
  }

  function highlight() {
    [...listEl.querySelectorAll(".menu-row")].forEach((el2) => {
      el2.classList.toggle("active", Number(el2.dataset.index) === activeIndex);
    });
  }

  function moveActive(delta) {
    const rowEls = [...listEl.querySelectorAll(".menu-row:not(.disabled)")];
    if (!rowEls.length) return;
    let idx = rowEls.findIndex((r) => Number(r.dataset.index) === activeIndex);
    if (idx < 0) idx = 0;
    idx = (idx + delta + rowEls.length) % rowEls.length;
    activeIndex = Number(rowEls[idx].dataset.index);
    highlight();
    rowEls[idx].scrollIntoView({ block: "nearest" });
  }

  function pickActive() {
    const rowEl = listEl.querySelector(".menu-row.active:not(.disabled)");
    if (!rowEl) return;
    const rowIndex = Number(rowEl.dataset.index);
    const searchLeaves = currentLeaves();
    if (searchLeaves) {
      const leaf = searchLeaves[rowIndex];
      if (leaf) pickLeaf(leaf, rowIndex);
    } else {
      const item = items[rowIndex];
      if (item && item.submenu) openSubmenuFor(item, rowEl);
      else if (item) pickLeaf(item, rowIndex);
    }
  }

  function onKey(e) {
    const top = layers[layers.length - 1];
    const myLayer = layerForEl.get(el);
    if (!myLayer || top !== myLayer) {
      // Submenu is on top: let it handle its own keys.
      return;
    }
    if (e.isComposing || composing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (query) {
        setQuery("");
      } else {
        const layer = layerForEl.get(el);
        closeSubmenu();
        if (layer) removeLayer(layer);
        if (bar && openBarOwner === bar) openBarOwner = null;
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      e.stopPropagation();
      moveActive(1);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      moveActive(-1);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      pickActive();
      return;
    }
    if (!searchable) return;
    if (e.key === "Backspace" && query) {
      e.preventDefault();
      e.stopPropagation();
      setQuery(query.slice(0, -1));
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      e.stopPropagation();
      setQuery(query + e.key);
    }
  }

  renderRows();
  const layer = pushLayer(el, {
    anchor,
    onClose: () => {
      window.removeEventListener("keydown", onKey, true);
      closeSubmenu();
      if (bar && openBarOwner === bar) openBarOwner = null;
    },
  });
  layerForEl.set(el, layer);
  layer.isMenu = true;
  if (bar) openBarOwner = bar;
  window.addEventListener("keydown", onKey, true);
  if (searchInput) {
    try {
      searchInput.focus({ preventScroll: true });
    } catch {
      searchInput.focus();
    }
  }
  clampMenuPosition(el, x, y);
  return layer;
}

const layerForEl = new WeakMap();

export function showContextMenu(x, y, items) {
  return openMenu({
    x,
    y,
    width: 210,
    items: items.map((it) => (it.label ? it : { separator: true })),
    onPick: (leaf) => leaf.onClick?.(),
    searchable: false,
    className: "context-menu",
  });
}

export function getOpenBarOwner() {
  return openBarOwner;
}

// -- F3 operator search --------------------------------------------------------

export function openSearchPalette({ commands = [], title = "Search", onPick = null } = {}) {
  const items = commands.map((c) => ({
    label: c.label,
    shortcut: c.shortcut || "",
    icon: c.icon || null,
    action: () => {
      if (onPick) onPick(c);
      else if (typeof c.action === "function") c.action();
      else setStatus(c.label);
    },
  }));
  return openMenu({
    anchor: null,
    x: Math.round((window.innerWidth - 500) / 2),
    y: Math.round(window.innerHeight * 0.16),
    width: 500,
    items,
    onPick: (leaf) => leaf.action?.(),
    searchable: true,
    alwaysSearch: true,
    placeholder: title,
    className: "search-palette",
  });
}

// -- pie menus -----------------------------------------------------------------

export function openPieMenu({ x = null, y = null, title = "Mode", items = [], onPick = null, holdKey = null } = {}) {
  const cx = x ?? window.innerWidth / 2;
  const cy = y ?? window.innerHeight / 2;
  const outerR = 138;
  const innerR = 36;
  let active = -1;
  let closed = false;

  const wrap = h("div", { class: "pie-layer" });
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("class", "pie-svg");
  svg.setAttribute("width", outerR * 2 + 20);
  svg.setAttribute("height", outerR * 2 + 20);
  svg.setAttribute("viewBox", `${-outerR - 10} ${-outerR - 10} ${outerR * 2 + 20} ${outerR * 2 + 20}`);
  const labels = [];
  const sectors = [];
  const n = items.length;
  const sectorAngle = (Math.PI * 2) / n;

  const bgCircle = document.createElementNS(svgNS, "circle");
  bgCircle.setAttribute("r", outerR + 6);
  bgCircle.setAttribute("class", "pie-bg");
  svg.append(bgCircle);

  function sectorPath(a0, a1) {
    const x0 = Math.cos(a0) * outerR;
    const y0 = Math.sin(a0) * outerR;
    const x1 = Math.cos(a1) * outerR;
    const y1 = Math.sin(a1) * outerR;
    const xi0 = Math.cos(a0) * innerR;
    const yi0 = Math.sin(a0) * innerR;
    const xi1 = Math.cos(a1) * innerR;
    const yi1 = Math.sin(a1) * innerR;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${x0} ${y0} A ${outerR} ${outerR} 0 ${large} 1 ${x1} ${y1} L ${xi1} ${yi1} A ${innerR} ${innerR} 0 ${large} 0 ${xi0} ${yi0} Z`;
  }

  items.forEach((item, i) => {
    const mid = -Math.PI / 2 + i * sectorAngle;
    const a0 = mid - sectorAngle / 2 + 0.015;
    const a1 = mid + sectorAngle / 2 - 0.015;
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", sectorPath(a0, a1));
    path.setAttribute("class", "pie-sector");
    path.dataset.index = i;
    path.addEventListener("pointerenter", () => setActive(i));
    path.addEventListener("click", (e) => {
      e.stopPropagation();
      setActive(i);
      choose(i);
    });
    svg.append(path);
    sectors.push(path);

    const lr = (innerR + outerR) / 2 + 6;
    const lx = Math.cos(mid) * lr;
    const ly = Math.sin(mid) * lr;
    const label = h("div", {
      class: "pie-label",
      style: { left: `${lx}px`, top: `${ly}px` },
    }, item.icon ? svgEl(item.icon, 14) : null, h("span", {}, item.label));
    label.dataset.index = i;
    label.addEventListener("pointerenter", () => setActive(i));
    labels.push(label);
  });

  const center = h("div", { class: "pie-center" }, h("span", {}, title));
  const pie = h("div", { class: "pie", style: { left: `${cx}px`, top: `${cy}px` } }, svg, center, ...labels);
  wrap.append(pie);
  const layer = pushLayer(wrap, {
    onClose: () => {
      closed = true;
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("pointermove", onMove, true);
    },
  });

  function setActive(i) {
    active = i;
    sectors.forEach((s, k) => s.classList.toggle("active", k === i));
    labels.forEach((l, k) => l.classList.toggle("active", k === i));
    if (i >= 0) center.firstChild.textContent = items[i].label;
    else center.firstChild.textContent = title;
  }

  function choose(i) {
    if (closed) return;
    const item = items[i];
    if (!item) return;
    closed = true;
    removeLayer(layer);
    if (item.submenu) {
      // "More" level: a sub-pie opened at the same spot.
      openPieMenu({
        x: cx,
        y: cy,
        title: item.label,
        items: item.submenu,
        onPick,
      });
      return;
    }
    if (onPick) onPick(item);
    else if (typeof item.action === "function") item.action();
    else setStatus(item.label);
  }

  function onMove(e) {
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < innerR - 8 || dist > outerR + 40) {
      setActive(-1);
      return;
    }
    let ang = Math.atan2(dy, dx) + Math.PI / 2;
    if (ang < 0) ang += Math.PI * 2;
    ang = ang % (Math.PI * 2);
    const idx = Math.round(ang / sectorAngle) % n;
    if (idx !== active) setActive(idx);
  }

  function onKey(e) {
    if (closed) return;
    const top = layers[layers.length - 1];
    if (top !== layer) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      removeLayer(layer);
      return;
    }
    if (e.key >= "1" && e.key <= "9") {
      const idx = Number(e.key) - 1;
      if (idx < items.length) {
        e.preventDefault();
        e.stopPropagation();
        choose(idx);
      }
    }
  }

  function onKeyUp(e) {
    if (closed) return;
    if (holdKey && e.key.toLowerCase() === holdKey.toLowerCase()) {
      e.preventDefault();
      if (active >= 0) choose(active);
      else removeLayer(layer);
    }
  }

  wrap.addEventListener("pointerdown", (e) => {
    if (e.target === wrap) removeLayer(layer);
  });
  window.addEventListener("pointermove", onMove, true);
  window.addEventListener("keydown", onKey, true);
  if (holdKey) window.addEventListener("keyup", onKeyUp, true);
  return layer;
}
