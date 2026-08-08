import { describe, it, expect } from "vitest";
import { Decoration } from "@codemirror/view";
import { buildHighlightDecorations, isInSkippedNodeType } from "../src/live-preview";

const noSkip = () => false;

type Descs = Array<{ from: number; to: number; decoration: Decoration }>;

const replaces = (descs: Descs) => descs.filter((d) => d.decoration.spec.widget);
const marks = (descs: Descs) => descs.filter((d) => !d.decoration.spec.widget);

describe("buildHighlightDecorations - 彩色高亮", () => {
  it("非编辑态：内容 mark + 3 个 replace（两侧 ==、颜色令牌）", () => {
    const text = "=={#57dee2}核心交互==";
    const descs = buildHighlightDecorations(text, 0, [], noSkip);
    expect(marks(descs)).toHaveLength(1);
    const r = replaces(descs);
    expect(r).toHaveLength(3);
    // 内容 mark 覆盖 innerFrom..innerTo（去掉 == 与令牌）
    expect(marks(descs)[0].from).toBe(2 + 6 + 3);
    expect(marks(descs)[0].to).toBe(text.length - 2);
    // 三个 replace 依次覆盖 [0,2)、[2,11)、[15,17)
    const spans = r.map((d) => [d.from, d.to]).sort((a, b) => a[0] - b[0]);
    expect(spans).toEqual([
      [0, 2],
      [2, 11],
      [15, text.length],
    ]);
  });

  it("编辑态（选区覆盖整段）：只保留内容 mark，不隐藏令牌", () => {
    const text = "=={#57dee2}核心交互==";
    const descs = buildHighlightDecorations(text, 0, [[0, text.length]], noSkip);
    expect(replaces(descs)).toHaveLength(0);
    expect(marks(descs)).toHaveLength(1);
  });

  it("base 偏移正确叠加", () => {
    // "xx =={#f00}a=="：内容 `a` 在文本索引 11，加上 base 10 后绝对位置 [21,22)
    const text = "xx =={#f00}a==";
    const descs = buildHighlightDecorations(text, 10, [], noSkip);
    const m = marks(descs)[0];
    expect(m.from).toBe(21);
    expect(m.to).toBe(22);
  });
});

describe("buildHighlightDecorations - ::高亮::", () => {
  it("非编辑态：内容 mark + 2 个 replace（两个 ::）", () => {
    const text = "::核心交互::";
    const descs = buildHighlightDecorations(text, 0, [], noSkip);
    expect(marks(descs)).toHaveLength(1);
    expect(marks(descs)[0].from).toBe(2);
    expect(marks(descs)[0].to).toBe(text.length - 2);
    const r = replaces(descs);
    expect(r).toHaveLength(2);
    const spans = r.map((d) => [d.from, d.to]).sort((a, b) => a[0] - b[0]);
    expect(spans).toEqual([
      [0, 2],
      [text.length - 2, text.length],
    ]);
  });

  it("编辑态：只保留内容 mark", () => {
    const text = "::核心交互::";
    const descs = buildHighlightDecorations(text, 0, [[0, text.length]], noSkip);
    expect(replaces(descs)).toHaveLength(0);
    expect(marks(descs)).toHaveLength(1);
  });
});

describe("buildHighlightDecorations - 提亮比例", () => {
  it("6 位颜色按设置的提亮比例渲染（60% → 滴答式提亮）", () => {
    const text = "=={#57dee2}核心交互==";
    const descs = buildHighlightDecorations(text, 0, [], noSkip, 60);
    const mark = marks(descs)[0];
    expect(mark.decoration.spec.attributes?.style).toBe("background-color:#bcf2f3");
  });
});

describe("isInSkippedNodeType - 语法树节点类型检查", () => {
  it("行内代码节点应跳过（Obsidian 节点名 inlineCode）", () => {
    expect(isInSkippedNodeType({ type: { name: "inlineCode" } })).toBe(true);
  });

  it("代码块节点应跳过（fencedCode/indentedCode）", () => {
    expect(isInSkippedNodeType({ type: { name: "fencedCode" } })).toBe(true);
    expect(isInSkippedNodeType({ type: { name: "indentedCode" } })).toBe(true);
  });

  it("HTML 注释与数学节点应跳过", () => {
    expect(isInSkippedNodeType({ type: { name: "Comment" } })).toBe(true);
    expect(isInSkippedNodeType({ type: { name: "inlineMath" } })).toBe(true);
    expect(isInSkippedNodeType({ type: { name: "MathBlock" } })).toBe(true);
  });

  it("普通段落/强调节点不跳过", () => {
    expect(isInSkippedNodeType({ type: { name: "Paragraph" } })).toBe(false);
    expect(isInSkippedNodeType({ type: { name: "Emphasis" } })).toBe(false);
  });

  it("向上遍历祖先节点", () => {
    // 行内代码内部文本节点 → 祖先 inlineCode 命中
    const inInlineCode = {
      type: { name: "code-text" },
      parent: { type: { name: "inlineCode" }, parent: null },
    };
    expect(isInSkippedNodeType(inInlineCode)).toBe(true);
    // 加粗文本 → 祖先 Paragraph 不命中
    const inBold = {
      type: { name: "strong" },
      parent: { type: { name: "Paragraph" }, parent: null },
    };
    expect(isInSkippedNodeType(inBold)).toBe(false);
  });
});

describe("buildHighlightDecorations - 边界", () => {
  it("shouldSkip 返回 true 时不生成装饰", () => {
    const descs = buildHighlightDecorations("::x::", 0, [], () => true);
    expect(descs).toHaveLength(0);
  });

  it("彩色高亮包裹 :: 时只生成彩色装饰", () => {
    const text = "=={#f00}a::b::c==";
    const descs = buildHighlightDecorations(text, 0, [], noSkip);
    // 1 个内容 mark + 3 个 replace，无额外 :: 装饰
    expect(marks(descs)).toHaveLength(1);
    expect(replaces(descs)).toHaveLength(3);
  });
});
