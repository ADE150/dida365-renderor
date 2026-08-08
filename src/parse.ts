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

/** 3 位简写 hex 展开为 6 位 */
function expandHex(hex: string): string {
  return hex.length === 3
    ? hex
        .split("")
        .map((c) => c + c)
        .join("")
    : hex;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = expandHex(hex);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  const d = max - min;
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h *= 60;
  }
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let rp = 0;
  let gp = 0;
  let bp = 0;
  if (hp < 1) [rp, gp, bp] = [c, x, 0];
  else if (hp < 2) [rp, gp, bp] = [x, c, 0];
  else if (hp < 3) [rp, gp, bp] = [0, c, x];
  else if (hp < 4) [rp, gp, bp] = [0, x, c];
  else if (hp < 5) [rp, gp, bp] = [x, 0, c];
  else [rp, gp, bp] = [c, 0, x];
  const m = l - c / 2;
  return {
    r: Math.round((rp + m) * 255),
    g: Math.round((gp + m) * 255),
    b: Math.round((bp + m) * 255),
  };
}

/**
 * 滴答清单风格提亮：保持色相与饱和度，把明度向白色推进 percent%。
 * - percent = 60 与滴答清单实际显示一致（L' = 0.4×L + 0.6×255）。
 * - 自带透明度的 4/8 位颜色不改。percent 超出 0-100 时钳制。
 */
export function applyLighten(hex: string, percent: number): string {
  if (hex.length === 4 || hex.length === 8) {
    return `#${hex}`;
  }
  const p = Math.max(0, Math.min(100, percent));
  if (p <= 0) return `#${hex}`;
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);
  const l2 = l + (1 - l) * (p / 100);
  const out = hslToRgb(h, s, l2);
  return `#${[out.r, out.g, out.b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** 判断文本开头是否带颜色令牌；合法则返回 {hex, rest}，否则 null。 */
export function parseColorTokenPrefix(text: string): { hex: string; rest: string } | null {
  const m = text.match(COLOR_TOKEN_RE);
  if (!m || !isValidHex(m[1])) return null;
  return { hex: m[1], rest: text.slice(m[0].length) };
}
