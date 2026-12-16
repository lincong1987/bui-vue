// Demo-only menus, commands and pie items for the BUI Vue workbench.
import { h, setStatus, undoStack, openDialog } from "../lib/core/runtime";

export const SEARCH_CATALOG = [
  { label: "Add Cube", shortcut: "Shift A", group: "Add" },
  { label: "Add Cylinder", shortcut: "Shift A", group: "Add" },
  { label: "Add UV Sphere", shortcut: "Shift A", group: "Add" },
  { label: "Add Plane", shortcut: "Shift A", group: "Add" },
  { label: "Add Torus", shortcut: "Shift A", group: "Add" },
  { label: "Add Monkey", shortcut: "Shift A", group: "Add" },
  { label: "Shade Smooth", group: "Object" },
  { label: "Shade Flat", group: "Object" },
  { label: "Subdivision Surface", shortcut: "Ctrl 1", group: "Object" },
  { label: "Separate", shortcut: "P", group: "Object" },
  { label: "Set Origin", group: "Object" },
  { label: "Apply Scale", shortcut: "Ctrl A", group: "Object" },
  { label: "Frame Selected", shortcut: "Numpad .", group: "View" },
  { label: "Frame All", shortcut: "Home", group: "View" },
  { label: "Toggle Theme", group: "View" },
  { label: "New Window", shortcut: "Shift F11", group: "Window" },
  { label: "Save", shortcut: "Ctrl S", group: "File" },
  { label: "Open...", shortcut: "Ctrl O", group: "File" },
  { label: "Save As...", shortcut: "Shift Ctrl S", group: "File" },
  { label: "Import glTF 2.0", group: "File" },
  { label: "Export glTF 2.0", group: "File" },
  { label: "Report a Bug", group: "Help" },
  { label: "Manual", group: "Help" },
];

export const MODIFIER_MENU = ["Subdivision Surface", "Bevel", "Array", "Mirror", "Solidify", "Boolean", "Weld", "Decimate"];

export const PIE_ITEMS = [
  { label: "Object Mode", icon: "object" },
  { label: "Edit Mode", icon: "cursor" },
  { label: "Sculpt Mode", icon: "material" },
  { label: "Vertex Paint", icon: "widgets" },
  { label: "Weight Paint", icon: "widgets" },
  { label: "Texture Paint", icon: "ramp" },
  { label: "Shade Smooth", icon: "render" },
  {
    label: "More",
    icon: "chevronRight",
    submenu: [
      { label: "Shade Flat" },
      { label: "Shade Auto Smooth" },
      { label: "Add Modifier" },
      { label: "Separate" },
      { label: "Apply Scale" },
    ],
  },
];

export interface DemoCtx {
  setPage: (id: string) => void;
  toggleTheme: () => void;
  openSearch: () => void;
  onPiePick?: (label: string) => void;
}

export function buildMenuSpecs(ctx: DemoCtx) {
  const add = (label: string) => () => setStatus("Add: " + label);
  return [
    {
      label: "File",
      items: [
        { label: "New", icon: "file", shortcut: "Ctrl N", action: () => setStatus("New file") },
        { label: "Open...", icon: "folder", shortcut: "Ctrl O", action: () => setStatus("Open file") },
        {
          label: "Open Recent",
          shortcut: "Shift Ctrl O",
          submenu: [{ label: "robot.blend" }, { label: "forest.blend" }, { label: "studio.blend" }],
        },
        "-",
        { label: "Save", icon: "file", shortcut: "Ctrl S", action: () => setStatus("Saved") },
        { label: "Save As...", shortcut: "Shift Ctrl S", action: () => setStatus("Save as") },
        { label: "Auto Save", checked: true },
        "-",
        {
          label: "Import",
          icon: "folder",
          submenu: [{ label: "glTF 2.0" }, { label: "FBX" }, { label: "Wavefront (.obj)" }],
        },
        {
          label: "Export",
          icon: "folder",
          submenu: [{ label: "glTF 2.0" }, { label: "USD" }],
        },
        "-",
        { label: "Quit", shortcut: "Ctrl Q", action: () => setStatus("Quit (demo)") },
      ],
    },
    {
      label: "Edit",
      items: [
        { label: "Undo", icon: "arrowLeft", shortcut: "Ctrl Z", action: () => undoStack.undo() },
        { label: "Redo", icon: "arrowRight", shortcut: "Shift Ctrl Z", action: () => undoStack.redo() },
        "-",
        { label: "Select All", shortcut: "A", action: () => setStatus("Select all") },
        { label: "Preferences...", icon: "gear", action: () => setStatus("Preferences (demo)") },
      ],
    },
    {
      label: "View",
      items: [
        { label: "Frame Selected", shortcut: "Numpad ." },
        { label: "Frame All", shortcut: "Home" },
        "-",
        { label: "Toggle Theme (Dark/Light)", icon: "moon", action: () => ctx.toggleTheme() },
        { label: "Search...", icon: "search", shortcut: "F3", action: () => ctx.openSearch() },
      ],
    },
    {
      label: "Add",
      items: [
        ...["Add Cube", "Add Cylinder", "Add UV Sphere", "Add Plane", "Add Torus", "Add Monkey"].map((l) => ({
          label: l,
          icon: "plus",
          shortcut: "Shift A",
          action: add(l),
        })),
        "-",
        { label: "Shade Smooth", action: add("Shade Smooth") },
        { label: "Shade Flat", action: add("Shade Flat") },
        { label: "Subdivision Surface", shortcut: "Ctrl 1", action: add("Subdivision Surface") },
        { label: "Separate", shortcut: "P", action: add("Separate") },
      ],
    },
    {
      label: "Object",
      items: [
        ...["Object Mode", "Edit Mode", "Sculpt Mode", "Vertex Paint", "Weight Paint", "Texture Paint"].map((l) => ({
          label: l,
          icon: "object",
        })),
        "-",
        { label: "Shade Smooth" },
        { label: "Shade Flat" },
        {
          label: "Set Origin",
          submenu: [{ label: "Origin to Geometry" }, { label: "Origin to 3D Cursor" }, { label: "Origin to Center of Mass" }],
        },
        { label: "Add Modifier", submenu: MODIFIER_MENU.map((m) => ({ label: m })) },
        { label: "Separate", shortcut: "P" },
        { label: "Apply Scale", shortcut: "Ctrl A" },
      ],
    },
    {
      label: "Window",
      items: [
        { label: "New Window", shortcut: "Shift F11", action: () => setStatus("New window") },
        { label: "Toggle Window Fullscreen", shortcut: "Ctrl Alt Space" },
        { label: "Toggle Window Maximized", shortcut: "Ctrl Alt Space" },
      ],
    },
    {
      label: "Help",
      items: [
        { label: "Manual", icon: "info" },
        { label: "Report a Bug", icon: "warning" },
        {
          label: "About BUI Vue...",
          icon: "info",
          action: () =>
            openDialog({
              title: "About BUI Vue",
              body: h(
                "div",
                { class: "about-body" },
                h("p", {}, "BUI Vue — Blender-style UI components for Vue 3."),
                h(
                  "p",
                  {},
                  "29 components for panels, numeric inputs, vectors, menus, pie menus, color tools, lists, trees and canvas editors.",
                ),
                h("p", {}, "Built with Vue 3.5, TypeScript and Vite. Blender Dark and Light theme tokens are included."),
              ),
              buttons: [{ label: "OK", primary: true }],
            }),
        },
      ],
    },
  ];
}

export function buildCommandCatalog(ctx: DemoCtx, menuSpecs: any[]) {
  const flat: any[] = [];
  function walk(items: any[], prefix: string) {
    for (const it of items) {
      if (!it || typeof it === "string" || it.separator || it.disabled) continue;
      if (it.submenu) walk(it.submenu, `${prefix}${it.label} \u25b8 `);
      else flat.push({ label: `${prefix}${it.label}`, shortcut: it.shortcut || "", action: it.action });
    }
  }
  for (const m of menuSpecs) walk(m.items, "");
  const extras = [
    { label: "Go to Overview", action: () => ctx.setPage("overview") },
    { label: "Go to Modifiers", action: () => ctx.setPage("modifiers") },
    { label: "Go to Object", action: () => ctx.setPage("object") },
    { label: "Go to Material", action: () => ctx.setPage("material") },
    { label: "Go to Widgets", action: () => ctx.setPage("widgets") },
    { label: "Go to Menus", action: () => ctx.setPage("menus") },
    { label: "Go to Form", action: () => ctx.setPage("form") },
  ];
  return [...flat, ...extras];
}
