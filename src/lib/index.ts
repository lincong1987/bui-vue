// BUI Vue — Vue 3 components for Blender-style tool interfaces. Import the
// plugin or individual components; styles ship as ./style.css from the library
// build (source: ./styles/bui.css).
import { defineComponent, h, type App } from "vue";
import "./styles/bui.css";

export { THEMES, applyTheme, applyTheme as applyBuiTheme } from "./core/theme";
export {
  statusText,
  setStatus,
  clipboard,
  undoStack,
  layers,
  pushLayer,
  removeLayer,
  closeLayer,
  closeTopLayer,
  closeAllLayers,
  ensureTooltip,
  openDialog,
  installBuiShortcuts,
  focusablesIn,
  shouldSuppressClick,
} from "./core/runtime";
export {
  openMenu,
  showContextMenu,
  openSearchPalette,
  openPieMenu,
  getOpenBarOwner,
  setMenuSearchAlias,
} from "./core/menu";
export { openColorPicker, hsvToRgb, rgbToHsv, rgbToHsl, hslToRgb } from "./core/colorpicker";
export { StringSearch } from "./core/search";
export { evalNumber } from "./core/expr";
export { calcFloatPrecision, formatNumber } from "./core/format";
export { ICONS } from "./core/icons";

import BuiIcon from "./components/BuiIcon.vue";
import BuiPanel from "./components/BuiPanel.vue";
import BuiPanelGroup from "./components/BuiPanelGroup.vue";
import BuiNumberField from "./components/BuiNumberField.vue";
import BuiNumberSlider from "./components/BuiNumberSlider.vue";
import BuiVectorField from "./components/BuiVectorField.vue";
import BuiCheckbox from "./components/BuiCheckbox.vue";
import BuiToggle from "./components/BuiToggle.vue";
import BuiEnumRow from "./components/BuiEnumRow.vue";
import BuiDropdown from "./components/BuiDropdown.vue";
import BuiTextField from "./components/BuiTextField.vue";
import BuiHotkeyField from "./components/BuiHotkeyField.vue";
import BuiButton from "./components/BuiButton.vue";
import BuiIconButton from "./components/BuiIconButton.vue";
import BuiMenuButton from "./components/BuiMenuButton.vue";
import BuiPopover from "./components/BuiPopover.vue";
import BuiTabs from "./components/BuiTabs.vue";
import BuiProgressBar from "./components/BuiProgressBar.vue";
import BuiLabel from "./components/BuiLabel.vue";
import BuiColorSwatch from "./components/BuiColorSwatch.vue";
import BuiListView from "./components/BuiListView.vue";
import BuiTreeView from "./components/BuiTreeView.vue";
import BuiGridView from "./components/BuiGridView.vue";
import BuiColorRamp from "./components/BuiColorRamp.vue";
import BuiCurveMapping from "./components/BuiCurveMapping.vue";
import BuiHistogram from "./components/BuiHistogram.vue";
import BuiMenuBar from "./components/BuiMenuBar.vue";

export const BuiSearchField = defineComponent({
  name: "BuiSearchField",
  inheritAttrs: false,
  setup(_, { attrs }) {
    return () => h(BuiTextField, { icon: "search", placeholder: "Search", ...attrs });
  },
});

export const BuiPathField = defineComponent({
  name: "BuiPathField",
  inheritAttrs: false,
  setup(_, { attrs }) {
    return () => h(BuiTextField, { icon: "folder", ...attrs });
  },
});

export {
  BuiIcon,
  BuiPanel,
  BuiPanelGroup,
  BuiNumberField,
  BuiNumberSlider,
  BuiVectorField,
  BuiCheckbox,
  BuiToggle,
  BuiEnumRow,
  BuiDropdown,
  BuiTextField,
  BuiHotkeyField,
  BuiButton,
  BuiIconButton,
  BuiMenuButton,
  BuiPopover,
  BuiTabs,
  BuiProgressBar,
  BuiLabel,
  BuiColorSwatch,
  BuiListView,
  BuiTreeView,
  BuiGridView,
  BuiColorRamp,
  BuiCurveMapping,
  BuiHistogram,
  BuiMenuBar,
};

export const components = {
  BuiIcon,
  BuiPanel,
  BuiPanelGroup,
  BuiNumberField,
  BuiNumberSlider,
  BuiVectorField,
  BuiCheckbox,
  BuiToggle,
  BuiEnumRow,
  BuiDropdown,
  BuiTextField,
  BuiSearchField,
  BuiPathField,
  BuiHotkeyField,
  BuiButton,
  BuiIconButton,
  BuiMenuButton,
  BuiPopover,
  BuiTabs,
  BuiProgressBar,
  BuiLabel,
  BuiColorSwatch,
  BuiListView,
  BuiTreeView,
  BuiGridView,
  BuiColorRamp,
  BuiCurveMapping,
  BuiHistogram,
  BuiMenuBar,
};

export const BuiVue = {
  install(app: App) {
    for (const [name, comp] of Object.entries(components)) {
      app.component(name, comp as any);
    }
  },
};

export default BuiVue;
