import {
  Decoration,
  EditorView,
  ViewPlugin,
  ViewUpdate,
  WidgetType,
} from "@codemirror/view";
import { EditorState, StateEffect } from "@codemirror/state";
import type { Range } from "@codemirror/state";
import { syntaxTree, tokenClassNodeProp } from "@codemirror/language";
import { findAllHighlights, applyLighten } from "./parse";

/** 6 位 RGB 高亮的当前提亮比例（0-100，60 = 滴答清单标准），由设置面板更新。 */
let currentLighten = 60;

export function setHighlightLighten(lighten: number): void {
  currentLighten = lighten;
}

/** 触发所有打开编辑器重算装饰的状态效果（设置变更时派发）。 */
export const refreshDecorationEffect = StateEffect.define<null>();

/** 用于隐藏分隔符/颜色令牌的零宽 widget */
class ZeroWidthWidget extends WidgetType {
  eq(): boolean {
    return true;
  }
  toDOM(): HTMLElement {
    const span = document.createElement("span");
    span.className = "dida-delimiter-widget";
    span.setAttribute("aria-hidden", "true");
    return span;
  }
  ignoreEvent(): boolean {
    return true;
  }
}

const zeroWidth = (): ZeroWidthWidget => new ZeroWidthWidget();

/** 应跳过的语法树节点 token 类（具体类名以 Obsidian 实际为准，真机验证时核对） */
const SKIP_TOKENS = new Set([
  "hmd-codeblock",
  "hmd-frontmatter",
  "hmd-math",
  "comment",
]);

/** 应跳过的语法树节点类型名（覆盖行内代码、代码块、HTML 注释等） */
const SKIP_NODE_NAMES = new Set([
  "InlineCode",
  "CodeText",
  "CodeMark",
  "FencedCode",
  "CodeBlock",
  "CodeInfo",
  "Comment",
]);

export interface NamedSyntaxNode {
  type: { name: string };
  parent?: NamedSyntaxNode | null;
}

/** 节点自身或任一祖先的类型名是否命中跳过名单（行内代码/代码块/注释等） */
export function isInSkippedNodeType(node: NamedSyntaxNode | null): boolean {
  let n: NamedSyntaxNode | null = node;
  while (n) {
    if (SKIP_NODE_NAMES.has(n.type.name)) return true;
    n = n.parent ?? null;
  }
  return false;
}

export function shouldSkipState(state: EditorState, pos: number): boolean {
  const tree = syntaxTree(state);
  if (tree.length === 0) return false;
  const node = tree.resolveInner(pos, 0);
  if (isInSkippedNodeType(node as unknown as NamedSyntaxNode)) return true;
  const cls = node.type.prop(tokenClassNodeProp) ?? "";
  return cls.split(" ").some((c) => SKIP_TOKENS.has(c));
}

export interface DecorationDescriptor {
  from: number;
  to: number;
  decoration: Decoration;
}

/**
 * 为一段文本生成高亮装饰描述（绝对坐标）。
 * - 非编辑态：内容上背景色，隐藏边界符号/颜色令牌。
 * - 编辑态（选区与高亮相交）：只给内容上色，边界符号原样显示（光标进入即见源码）。
 */
export function buildHighlightDecorations(
  text: string,
  base: number,
  selection: Array<[number, number]>,
  shouldSkip: (pos: number) => boolean,
  lighten = 60
): DecorationDescriptor[] {
  const descs: DecorationDescriptor[] = [];
  const inSelection = (from: number, to: number) =>
    selection.some(([sFrom, sTo]) => sFrom <= to && sTo >= from);

  for (const m of findAllHighlights(text)) {
    const from = base + m.from;
    const to = base + m.to;
    if (shouldSkip(from)) continue;
    const innerFrom = base + m.innerFrom;
    const innerTo = base + m.innerTo;
    const editing = inSelection(from, to);

    if (m.type === "colored-highlight") {
      descs.push({
        from: innerFrom,
        to: innerTo,
        decoration: Decoration.mark({
          attributes: { style: `background-color:${applyLighten(m.hex, lighten)}` },
        }),
      });
      if (!editing) {
        const tokenFrom = base + m.tokenFrom;
        const tokenTo = base + m.tokenTo;
        descs.push({ from, to: from + 2, decoration: Decoration.replace({ widget: zeroWidth(), inclusive: false }) });
        descs.push({ from: tokenFrom, to: tokenTo, decoration: Decoration.replace({ widget: zeroWidth(), inclusive: false }) });
        descs.push({ from: to - 2, to, decoration: Decoration.replace({ widget: zeroWidth(), inclusive: false }) });
      }
    } else {
      descs.push({
        from: innerFrom,
        to: innerTo,
        decoration: Decoration.mark({ class: "dida-highlight-default" }),
      });
      if (!editing) {
        descs.push({ from, to: from + 2, decoration: Decoration.replace({ widget: zeroWidth(), inclusive: false }) });
        descs.push({ from: to - 2, to, decoration: Decoration.replace({ widget: zeroWidth(), inclusive: false }) });
      }
    }
  }
  return descs;
}

class DidaHighlightViewPlugin {
  decorations: ReturnType<typeof Decoration.set>;

  constructor(view: EditorView) {
    this.decorations = this.recompute(view);
  }

  update(update: ViewUpdate): void {
    const settingsChanged = update.transactions.some((t) =>
      t.effects.some((e) => e.is(refreshDecorationEffect))
    );
    if (update.docChanged || update.viewportChanged || update.selectionSet || settingsChanged) {
      this.decorations = this.recompute(update.view);
    }
  }

  recompute(view: EditorView): ReturnType<typeof Decoration.set> {
    const all: Array<Range<Decoration>> = [];
    const selection = view.state.selection.ranges.map(
      (r) => [r.from, r.to] as [number, number]
    );
    for (const { from, to } of view.visibleRanges) {
      const text = view.state.doc.sliceString(from, to);
      const descs = buildHighlightDecorations(
        text,
        from,
        selection,
        (pos) => shouldSkipState(view.state, pos),
        currentLighten
      );
      for (const d of descs) {
        all.push(d.decoration.range(d.from, d.to));
      }
    }
    return Decoration.set(all, true);
  }
}

export const didaHighlightExtension = ViewPlugin.fromClass(
  DidaHighlightViewPlugin,
  { decorations: (v) => v.decorations }
);
