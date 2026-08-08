import { describe, it, expect } from "vitest";
import {
  findColoredHighlights,
  findColonHighlights,
  findAllHighlights,
  parseColorTokenPrefix,
  isValidHex,
  applySoftness,
} from "../src/parse";

describe("isValidHex", () => {
  it("接受 3/4/6/8 位，拒绝 5/7 位", () => {
    expect(isValidHex("57dee2")).toBe(true);
    expect(isValidHex("f00")).toBe(true);
    expect(isValidHex("f00f")).toBe(true);
    expect(isValidHex("ff000080")).toBe(true);
    expect(isValidHex("12345")).toBe(false);
    expect(isValidHex("1234567")).toBe(false);
  });
});

describe("findColoredHighlights", () => {
  it("匹配基本彩色高亮并给出正确偏移", () => {
    const text = "=={#57dee2}核心交互==";
    const matches = findColoredHighlights(text);
    expect(matches).toHaveLength(1);
    const m = matches[0];
    expect(m.hex).toBe("57dee2");
    expect(m.content).toBe("核心交互");
    expect(m.from).toBe(0);
    expect(m.to).toBe(text.length);
    expect(m.innerFrom).toBe(m.tokenTo);
    expect(m.innerTo).toBe(m.to - 2);
  });

  it("支持 3/8 位十六进制与大小写", () => {
    expect(findColoredHighlights("=={#F00}x==")[0].hex).toBe("F00");
    expect(findColoredHighlights("=={#ff000080}x==")[0].hex).toBe("ff000080");
  });

  it("拒绝 5/7 位十六进制（CSS 不支持）", () => {
    expect(findColoredHighlights("=={#12345}x==")).toHaveLength(0);
    expect(findColoredHighlights("=={#1234567}x==")).toHaveLength(0);
  });

  it("非十六进制颜色不匹配", () => {
    expect(findColoredHighlights("=={#红色}文本==")).toHaveLength(0);
  });

  it("一行多个", () => {
    expect(findColoredHighlights("=={#f00}a== b =={#0f0}c==")).toHaveLength(2);
  });

  it("未闭合或内容为空不匹配", () => {
    expect(findColoredHighlights("=={#f00}abc")).toHaveLength(0);
    expect(findColoredHighlights("=={#f00}==")).toHaveLength(0);
  });
});

describe("findColonHighlights", () => {
  it("匹配 ::文本:: 并给出正确偏移", () => {
    const text = "::核心交互::";
    const matches = findColonHighlights(text);
    expect(matches).toHaveLength(1);
    const m = matches[0];
    expect(m.content).toBe("核心交互");
    expect(m.from).toBe(0);
    expect(m.to).toBe(text.length);
    expect(m.innerFrom).toBe(2);
    expect(m.innerTo).toBe(text.length - 2);
  });

  it("内容含冒号或换行不匹配", () => {
    expect(findColonHighlights("::a:b::")).toHaveLength(0);
    expect(findColonHighlights("::a\nb::")).toHaveLength(0);
  });

  it("一行多个", () => {
    expect(findColonHighlights("::a:: b ::c::")).toHaveLength(2);
  });

  it("未闭合不匹配", () => {
    expect(findColonHighlights("::abc")).toHaveLength(0);
  });
});

describe("findAllHighlights", () => {
  it("彩色高亮包裹 :: 时不重复生成", () => {
    const text = "=={#f00}a::b::c==";
    const matches = findAllHighlights(text);
    expect(matches).toHaveLength(1);
    expect(matches[0].type).toBe("colored-highlight");
  });

  it("按位置排序", () => {
    // "::a:: =={#f00}b==" 中 ::a:: 占 [0,5)，彩色高亮从索引 6 开始
    const matches = findAllHighlights("::a:: =={#f00}b==");
    expect(matches.map((m) => m.from)).toEqual([0, 6]);
    expect(matches.map((m) => m.type)).toEqual(["colon-highlight", "colored-highlight"]);
  });
});

describe("parseColorTokenPrefix", () => {
  it("识别开头的颜色令牌", () => {
    expect(parseColorTokenPrefix("{#57dee2}核心交互")).toEqual({ hex: "57dee2", rest: "核心交互" });
  });

  it("无令牌或非法令牌返回 null", () => {
    expect(parseColorTokenPrefix("核心交互")).toBeNull();
    expect(parseColorTokenPrefix("{#12345}abc")).toBeNull();
  });
});

describe("applySoftness", () => {
  it("100% 时保持原色（不发灰、不混合）", () => {
    expect(applySoftness("57dee2", 100)).toBe("#57dee2");
  });

  it("50% 时与主题默认高亮色 color-mix 混合", () => {
    expect(applySoftness("57dee2", 50)).toBe(
      "color-mix(in oklab, #57dee2 50%, var(--text-highlight-bg, #ffff00))"
    );
  });

  it("自带 alpha 的 8 位颜色不受影响", () => {
    expect(applySoftness("ff000080", 50)).toBe("#ff000080");
  });

  it("自带 alpha 的 4 位颜色不受影响", () => {
    expect(applySoftness("f00f", 50)).toBe("#f00f");
  });

  it("3 位简写 RGB 同样参与混合", () => {
    expect(applySoftness("f00", 50)).toBe(
      "color-mix(in oklab, #f00 50%, var(--text-highlight-bg, #ffff00))"
    );
  });

  it("超出 0-100 的百分比被钳制", () => {
    expect(applySoftness("57dee2", 150)).toBe("#57dee2");
    expect(applySoftness("57dee2", -10)).toBe(
      "color-mix(in oklab, #57dee2 0%, var(--text-highlight-bg, #ffff00))"
    );
  });
});
