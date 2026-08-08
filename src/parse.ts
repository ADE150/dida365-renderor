/** 滴答清单 Markdown 扩展语法解析模块 —— 阅读视图与实时预览共用的唯一语法定义来源。 */

export interface ColoredHighlightMatch {
  type: "colored-highlight";
  hex: string;
  content: string;
  /** 整个 `=={#hex}content==` 起止（相对被搜索文本） */
  from: number;
  to: number;
  /** 内容文本起止 */
  innerFrom: number;
  innerTo: number;
  /** `{#hex}` 令牌起止 */
  tokenFrom: number;
  tokenTo: number;
}

export interface ColonHighlightMatch {
  type: "colon-highlight";
  content: string;
  /** 整个 `::content::` 起止 */
  from: number;
  to: number;
  /** 内容文本起止 */
  innerFrom: number;
  innerTo: number;
}

export type DidaHighlightMatch = ColoredHighlightMatch | ColonHighlightMatch;

const HEX = "[0-9a-fA-F]{3,8}";
/** `=={#hex}content==`：hex 为 3~8 位十六进制，content 不含 `=`/换行且非空 */
const COLORED_HIGHLIGHT_RE = new RegExp(`==\\{#(${HEX})\\}([^=\\n]+?)==`, "g");
/** `::content::`：content 不含 `:`/换行且非空 */
const COLON_HIGHLIGHT_RE = /::([^:\n]+?)::/g;
/** 文本开头的颜色令牌，形如 `{#57dee2}` */
const COLOR_TOKEN_RE = /^\{#([0-9a-fA-F]{3,8})\}/;

/** CSS 支持 3/4/6/8 位十六进制 */
export function isValidHex(hex: string): boolean {
  return [3, 4, 6, 8].includes(hex.length);
}

export function findColoredHighlights(text: string): ColoredHighlightMatch[] {
  const result: ColoredHighlightMatch[] = [];
  const re = new RegExp(COLORED_HIGHLIGHT_RE.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (!isValidHex(m[1])) continue;
    const from = m.index;
    const to = from + m[0].length;
    const hex = m[1];
    const tokenFrom = from + 2;
    const tokenTo = tokenFrom + hex.length + 3; // `{#` + hex + `}`
    result.push({
      type: "colored-highlight",
      hex,
      content: m[2],
      from,
      to,
      innerFrom: tokenTo,
      innerTo: to - 2,
      tokenFrom,
      tokenTo,
    });
  }
  return result;
}

export function findColonHighlights(text: string): ColonHighlightMatch[] {
  const result: ColonHighlightMatch[] = [];
  const re = new RegExp(COLON_HIGHLIGHT_RE.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    const from = m.index;
    const to = from + m[0].length;
    result.push({
      type: "colon-highlight",
      content: m[1],
      from,
      to,
      innerFrom: from + 2,
      innerTo: to - 2,
    });
  }
  return result;
}

/** 合并两种语法结果：被彩色高亮包裹的 :: 不再单独生成；按位置排序。 */
export function findAllHighlights(text: string): DidaHighlightMatch[] {
  const colored = findColoredHighlights(text);
  const colon = findColonHighlights(text).filter(
    (m) => !colored.some((c) => m.from < c.to && m.to > c.from)
  );
  return [...colored, ...colon].sort((a, b) => a.from - b.from);
}

/**
 * 给 6 位 RGB（及 3 位简写）高亮应用默认不透明度，返回完整 CSS 颜色字符串。
 * 自带透明度的 4/8 位颜色不改。opacityPercent 超出 0-100 时钳制。
 */
export function applyOpacity(hex: string, opacityPercent: number): string {
  if (hex.length === 4 || hex.length === 8) {
    return `#${hex}`;
  }
  let rgb = hex;
  if (hex.length === 3) {
    rgb = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const clamped = Math.max(0, Math.min(100, opacityPercent));
  if (clamped >= 100) return `#${rgb}`;
  const alpha = Math.round((clamped / 100) * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${rgb}${alpha}`;
}

/** 判断文本开头是否带颜色令牌；合法则返回 {hex, rest}，否则 null。 */
export function parseColorTokenPrefix(text: string): { hex: string; rest: string } | null {
  const m = text.match(COLOR_TOKEN_RE);
  if (!m || !isValidHex(m[1])) return null;
  return { hex: m[1], rest: text.slice(m[0].length) };
}
