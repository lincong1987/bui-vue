import { readonly, ref } from "vue";

export type Lang = "zh" | "en";

export const LANG_KEY = "bui-vue-lang";

const TITLES: Record<Lang, string> = {
  en: "BUI Vue — Blender-style UI components for Vue 3",
  zh: "BUI Vue — 面向 Vue 3 的 Blender 风格组件库",
};

function asLang(value: string | null | undefined): Lang | null {
  return value === "zh" || value === "en" ? value : null;
}

function detectLang(): Lang {
  if (typeof window !== "undefined") {
    try {
      const saved = asLang(localStorage.getItem(LANG_KEY));
      if (saved) return saved;
    } catch {
      // Storage can be unavailable in private modes.
    }
    if (/^zh(?:-|$)/i.test(navigator.language || "")) return "zh";
  }
  return "en";
}

export const lang = ref<Lang>(detectLang());
export const currentLang = readonly(lang);

export function t(en: string, zh: string): string {
  return lang.value === "zh" ? zh : en;
}

export function applyDocumentLocale() {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang.value === "zh" ? "zh-CN" : "en";
  document.title = TITLES[lang.value];
}

export function setLang(next: Lang) {
  lang.value = next;
  applyDocumentLocale();
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    // Ignore storage errors.
  }
}

export function toggleLang() {
  setLang(lang.value === "zh" ? "en" : "zh");
}

export function useI18n() {
  return { lang: currentLang, t, setLang, toggleLang };
}

applyDocumentLocale();
