import { findAllHighlights, parseColorTokenPrefix, applySoftness } from "./parse";

/** 不得触碰的元素选择器（代码、链接、数学等） */
const SKIP_SELECTOR = "code, pre, kbd, a, .math, .math-block, script, style";

/** 节点或其祖先是否处于需跳过的元素内 */
function isSkipped(node: Node): boolean {
  let el: HTMLElement | null = node.parentElement;
  while (el) {
    if (el.matches(SKIP_SELECTOR)) return true;
    el = el.parentElement;
  }
  return false;
}

/** 处理已被 Obsidian 解析成 `<mark>{#hex}...` 的高亮：去令牌 + 着色 */
function normalizeColoredMarks(root: HTMLElement, intensity: number): void {
  const marks = Array.from(root.querySelectorAll("mark"));
  for (const mark of marks) {
    if (isSkipped(mark)) continue;
    const firstText = mark.firstChild;
    if (!firstText || firstText.nodeType !== Node.TEXT_NODE) continue;
    const parsed = parseColorTokenPrefix(firstText.textContent ?? "");
    if (!parsed) continue;
    firstText.textContent = parsed.rest;
    mark.setAttribute("style", `background-color:${applySoftness(parsed.hex, intensity)}`);
    if (firstText.textContent === "") mark.removeChild(firstText);
  }
}

/** 把单个文本节点中的 ::content:: 与未解析的 =={#hex}content== 转成 <mark> */
function replaceInlineHighlights(textNode: Text, intensity: number): void {
  const text = textNode.textContent ?? "";
  if (!text.includes("::") && !text.includes("==")) return;
  const matches = findAllHighlights(text);
  if (matches.length === 0) return;
  const doc = textNode.ownerDocument!;
  for (const m of [...matches].reverse()) {
    const mark = doc.createElement("mark");
    if (m.type === "colored-highlight") {
      mark.setAttribute("style", `background-color:${applySoftness(m.hex, intensity)}`);
    }
    mark.textContent = text.slice(m.innerFrom, m.innerTo);
    const range = doc.createRange();
    range.setStart(textNode, m.from);
    range.setEnd(textNode, m.to);
    range.deleteContents();
    range.insertNode(mark);
  }
}

/**
 * 阅读视图处理入口：实时预览（.cm-editor 内）不做处理，交给 CM6 装饰。
 * intensity 为 6 位 RGB 高亮的颜色浓郁度（0-100，100 = 原色）。
 */
export function processReadingView(el: HTMLElement, intensity = 100): void {
  if (el.closest(".cm-editor")) return;
  normalizeColoredMarks(el, intensity);
  const walker = document.createNodeIterator(el, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  const textNodes: Text[] = [];
  while ((node = walker.nextNode())) textNodes.push(node as Text);
  for (const tn of textNodes) {
    if (isSkipped(tn)) continue;
    replaceInlineHighlights(tn, intensity);
  }
}
