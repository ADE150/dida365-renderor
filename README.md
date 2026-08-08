# 滴答清单渲染增强（Dida365 Renderor）

在 Obsidian 中正确渲染滴答清单（TickTick）的 Markdown 扩展高亮语法，让你把笔记从滴答清单带到 Obsidian 时，高亮效果原样保留。

## 功能

支持两种滴答清单高亮语法：

| 语法 | 效果 |
| --- | --- |
| `::高亮文本::` | 默认高亮，颜色跟随 Obsidian 主题 |
| `=={#57dee2}高亮文本==` | 自定义背景色的高亮（`#` + 3/4/6/8 位十六进制） |

示例：

```markdown
::核心交互::
=={#57dee2}核心交互==
```

阅读视图与实时预览（Live Preview）均可正常渲染；光标进入高亮时会展开显示原始源码，手感与原生 `==高亮==` 一致。

不会处理：代码块、行内代码、数学公式、链接内部；普通 `==高亮==` 仍由 Obsidian 原生渲染，本插件不干预。

## 设置

插件设置中可调整「彩色高亮浓郁度」（0-100%，默认 100%）。100% = 鲜艳原色；调低后向 Obsidian 主题的默认高亮色柔和混合，得到不发灰的淡彩。该设置只作用于 `=={#57dee2}文本==` 这类不带透明度的颜色；自带透明度的 4/8 位颜色不受影响。

## 安装

### 方法一：手动安装

1. 下载最新 Release 中的 `main.js`、`manifest.json`、`styles.css`。
2. 放入你的笔记库 `.obsidian/plugins/dida365-renderor/`。
3. 在 Obsidian 设置 → 第三方插件中启用「滴答清单渲染增强」。

### 方法二：BRAT

待上架后可通过 BRAT 添加本仓库安装。

## 开发

```bash
npm install
npm run build        # 构建 main.js
npm test             # 单元测试
npm run build:copy   # 构建并复制到本机笔记库插件目录（路径见 scripts/copy-to-vault.mjs）
```

## 致谢

面向滴答清单中国版用户的 Markdown 高亮语法兼容插件。
