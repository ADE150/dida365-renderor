import { copyFileSync, mkdirSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const vaultPluginDir = "C:\\Users\\ADE\\Documents\\笔记\\.obsidian\\plugins\\obsidian-dida365-renderor";

mkdirSync(vaultPluginDir, { recursive: true });

for (const file of ["main.js", "manifest.json", "styles.css"]) {
  const src = join(root, file);
  if (!existsSync(src)) {
    console.error(`[copy] 缺少 ${file}，请先 npm run build`);
    process.exit(1);
  }
  copyFileSync(src, join(vaultPluginDir, file));
  console.log(`[copy] ${file} → vault`);
}

console.log("[copy] 完成。在 Obsidian 中重新加载插件以生效。");
