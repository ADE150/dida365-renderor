/**
 * Obsidian 运行时向 `@codemirror/language` 注入了 `tokenClassNodeProp`
 * （npm 发布的版本不含）。此处为模块增强（augmentation），仅用于让 `tsc`
 * 通过；运行时该值由 Obsidian 提供。
 */
export {};

declare module "@codemirror/language" {
  export const tokenClassNodeProp: import("@lezer/common").NodeProp<string>;
}
