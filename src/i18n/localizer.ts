// Localizes the rendered workbench, including library-owned microcopy, menu
// layers, dialogs, tooltips and status messages. Source strings stay in English;
// Chinese copy lives in ./zh.ts keyed by the normalized English text.

import { watch } from "vue";
import { currentLang, type Lang } from "./index";
import { translateString } from "./zh";

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "NOSCRIPT", "SVG"]);
const ATTRS = ["placeholder", "aria-label", "title", "alt", "data-tip"] as const;

type TextRecord = { orig: string; applied: string };
type AttrRecord = { orig: string; applied: string };

const textRecords = new WeakMap<Text, TextRecord>();
const attrRecords = new WeakMap<Element, Record<string, AttrRecord>>();

function skipped(el: Element | null): boolean {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.closest("[data-no-i18n]")) return true;
  return el.closest("script,style,code,pre,textarea,noscript,svg") !== null;
}

function applyTextNode(node: Text, locale: Lang) {
  if (skipped(node.parentElement)) return;
  const current = node.nodeValue ?? "";
  if (!current) return;
  const rec = textRecords.get(node);
  if (!rec || current !== rec.applied) {
    const orig = current;
    const target = locale === "zh" ? translateString(orig, locale) : orig;
    textRecords.set(node, { orig, applied: target });
    if (target !== current) node.nodeValue = target;
    return;
  }
  if (locale === "en") {
    if (current !== rec.orig) {
      node.nodeValue = rec.orig;
      rec.applied = rec.orig;
    }
    return;
  }
  const target = translateString(rec.orig, locale);
  rec.applied = target;
  if (target !== current) node.nodeValue = target;
}

function applyAttr(el: Element, name: string, locale: Lang) {
  if (skipped(el)) return;
  const current = el.getAttribute(name);
  if (current === null) return;
  let recs = attrRecords.get(el);
  if (!recs) {
    recs = {};
    attrRecords.set(el, recs);
  }
  const rec = recs[name];
  if (!rec || current !== rec.applied) {
    const orig = current;
    const target = locale === "zh" ? translateString(orig, locale) : orig;
    recs[name] = { orig, applied: target };
    if (target !== current) el.setAttribute(name, target);
    return;
  }
  if (locale === "en") {
    if (current !== rec.orig) {
      el.setAttribute(name, rec.orig);
      rec.applied = rec.orig;
    }
    return;
  }
  const target = translateString(rec.orig, locale);
  rec.applied = target;
  if (target !== current) el.setAttribute(name, target);
}

function applyTree(root: Node, locale: Lang) {
  if (root.nodeType === Node.TEXT_NODE) {
    applyTextNode(root as Text, locale);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  const el = root as Element;
  if (el.nodeType === Node.ELEMENT_NODE && skipped(el)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    applyTextNode(node as Text, locale);
    node = walker.nextNode();
  }
  if (el.nodeType === Node.ELEMENT_NODE) {
    for (const name of ATTRS) applyAttr(el, name, locale);
  }
  for (const child of Array.from(el.querySelectorAll("*"))) {
    if (skipped(child)) continue;
    for (const name of ATTRS) applyAttr(child, name, locale);
  }
}

/**
 * Translates the mounted demo in place (zh/en), following Vue's dynamic
 * updates and imperative overlay layers. Returns a cleanup function.
 */
export function startLocalizer(root: HTMLElement = document.body) {
  let active = true;
  let applying = false;

  const retranslateAll = () => {
    if (!active) return;
    applying = true;
    applyTree(root, currentLang.value);
    applying = false;
  };

  const observer = new MutationObserver((records) => {
    if (applying || !active) return;
    const locale = currentLang.value;
    applying = true;
    for (const record of records) {
      if (record.type === "childList") {
        for (const added of Array.from(record.addedNodes)) applyTree(added, locale);
      } else if (record.type === "characterData") {
        const target = record.target;
        if (target.nodeType === Node.TEXT_NODE) applyTextNode(target as Text, locale);
      } else if (record.type === "attributes" && record.attributeName) {
        applyAttr(record.target as Element, record.attributeName, locale);
      }
    }
    applying = false;
  });
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...ATTRS],
  });

  const stopWatch = watch(
    currentLang,
    () => {
      retranslateAll();
    },
    { flush: "post" },
  );

  retranslateAll();
  return () => {
    active = false;
    observer.disconnect();
    stopWatch();
  };
}
