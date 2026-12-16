// Simplified Blender-style SVG icons.
// `BuiIcon.vue` renders these with <svg class="ico">; imperative layers use svgEl().

export const ICONS: Record<string, string> = {
  chevronDown: '<path d="M4 6l4 4 4-4"/>',
  chevronRight: '<path d="M6 4l4 4-4 4"/>',
  chevronLeft: '<path d="M10 4L6 8l4 4"/>',
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  minus: '<path d="M3 8h10"/>',
  close: '<path d="M4 4l8 8M12 4l-8 8"/>',
  grip: '<g fill="currentColor" stroke="none"><circle cx="5" cy="4" r="1"/><circle cx="11" cy="4" r="1"/><circle cx="5" cy="8" r="1"/><circle cx="11" cy="8" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="11" cy="12" r="1"/></g>',
  search: '<circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2L14 14"/>',
  eye: '<path d="M1.5 8s2.4-4 6.5-4 6.5 4 6.5 4-2.4 4-6.5 4S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="1.8"/>',
  cursor: '<path d="M4 2l8 6-3.6.8L10 12.5l-1.5.7-1.6-3.7L4.5 12z" fill="currentColor" stroke="none"/>',
  camera: '<rect x="2.5" y="4.5" width="11" height="8" rx="1.5"/><circle cx="8" cy="8.5" r="2.2"/><path d="M5 4.5l1-1.5h4l1 1.5"/>',
  render: '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2"/>',
  gear: '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M12.6 3.4l-1.4 1.4M4.8 11.2l-1.4 1.4"/>',
  object: '<rect x="3.5" y="3.5" width="9" height="9" rx="1"/><path d="M3.5 7h9M7 3.5v9"/>',
  modifier: '<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="5" cy="4.5" r="1.4" fill="currentColor"/><circle cx="11" cy="8" r="1.4" fill="currentColor"/><circle cx="7" cy="11.5" r="1.4" fill="currentColor"/>',
  material: '<circle cx="8" cy="8" r="5.5"/><circle cx="6" cy="6.4" r="1.4"/><circle cx="10" cy="6.4" r="1.4"/><circle cx="5.4" cy="9.6" r="1.4"/><circle cx="10.6" cy="9.6" r="1.4"/><circle cx="8" cy="5" r="1.1"/>',
  widgets: '<rect x="2.5" y="3" width="11" height="4" rx="1"/><rect x="2.5" y="9" width="5" height="4" rx="1"/><rect x="8.5" y="9" width="5" height="4" rx="1"/>',
  python: '<path d="M8 2l3 2v4H5V4l3-2zM8 14l-3-2V8h6v4l-3 2z"/><circle cx="6.4" cy="4.8" r=".7" fill="currentColor"/><circle cx="9.6" cy="11.2" r=".7" fill="currentColor"/>',
  menu: '<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/><path d="M11 4l2 0-2 4"/>',
  info: '<circle cx="8" cy="8" r="5.5"/><path d="M8 7v4M8 4.8v.4"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/>',
  moon: '<path d="M12.8 9.6A5.5 5.5 0 016.4 3.2a5.5 5.5 0 106.4 6.4z"/>',
  folder: '<path d="M2 4.5h4l1.2 1.5H14v6.5H2z"/>',
  file: '<path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3"/>',
  play: '<path d="M5 3l7 5-7 5z" fill="currentColor" stroke="none"/>',
  refresh: '<path d="M13 8a5 5 0 11-1.5-3.5M13 2v3h-3"/>',
  dropper: '<path d="M10.5 2.5l3 3-1.2 1.2-1-1L5 11.5 3 13l-1-1 .5-2 6.3-6.3-1-1z"/>',
  dot: '<circle cx="8" cy="8" r="2.4" fill="currentColor" stroke="none"/>',
  arrowLeft: '<path d="M10 3L5 8l5 5"/>',
  arrowRight: '<path d="M6 3l5 5-5 5"/>',
  tree: '<path d="M3 3v6h5M3 9v4h5"/><rect x="8" y="2" width="5" height="3" rx=".6"/><rect x="8" y="7.5" width="5" height="3" rx=".6"/>',
  list: '<path d="M3 4h10M3 8h10M3 12h10"/><circle cx="1.4" cy="4" r=".8" fill="currentColor"/><circle cx="1.4" cy="8" r=".8" fill="currentColor"/><circle cx="1.4" cy="12" r=".8" fill="currentColor"/>',
  grid: '<rect x="2.5" y="2.5" width="4.5" height="4.5" rx=".8"/><rect x="9" y="2.5" width="4.5" height="4.5" rx=".8"/><rect x="2.5" y="9" width="4.5" height="4.5" rx=".8"/><rect x="9" y="9" width="4.5" height="4.5" rx=".8"/>',
  curve: '<path d="M2 12c3-8 6-8 9 0"/><circle cx="2" cy="12" r="1" fill="currentColor"/><circle cx="11" cy="12" r="1" fill="currentColor"/>',
  ramp: '<path d="M2 12h12"/><path d="M2 12V5"/><circle cx="4" cy="5" r="1.4"/><circle cx="8" cy="7" r="1.4"/><circle cx="12" cy="5" r="1.4"/>',
  warning: '<path d="M8 2l6 11H2z"/><path d="M8 6v3.5M8 11.2v.3"/>',
  film: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M5 3v10M11 3v10M2 8h12"/>',
  duplicate: '<rect x="5" y="5" width="8" height="8" rx="1"/><path d="M3 10V3h7"/>',
};

export function svgHtml(name: string): string {
  return ICONS[name] || ICONS.dot;
}

export function svgEl(name: string, size = 16, cls = ""): SVGSVGElement {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.5");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("class", `ico ${cls}`.trim());
  svg.innerHTML = svgHtml(name);
  return svg;
}
