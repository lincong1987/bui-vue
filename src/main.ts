import { createApp } from "vue";
import DemoApp from "./demo/DemoApp.vue";
import { applyTheme } from "./lib/core/theme";
import { setMenuSearchAlias } from "./lib/core/menu";
import { applyDocumentLocale } from "./i18n";
import { translateString } from "./i18n/zh";
import { startLocalizer } from "./i18n/localizer";
import "./lib/styles/bui.css";
import "./demo/demo.css";

const saved = localStorage.getItem("bui-vue-theme");
applyTheme(saved === "light" ? "light" : "dark");
applyDocumentLocale();
setMenuSearchAlias((text) => translateString(text, "zh"));

createApp(DemoApp).mount("#app");
startLocalizer(document.body);
