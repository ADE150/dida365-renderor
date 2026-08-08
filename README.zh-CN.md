# obsidian-dida365-renderor

**English: [README.md](./README.md)**

在 Obsidian 中正确渲染滴答清单（TickTick）的 Markdown 扩展高亮语法，让你把笔记从滴答清单带到 Obsidian 时，高亮效果原样保留。

## 功能

支持滴答清单的两种高亮语法：

| 语法 | 效果 |
| --- | --- |
| `::高亮文本::` | 高亮，颜色跟随 Obsidian 主题 |
| `=={#57dee2}高亮文本==` | 自定义颜色高亮，观感与滴答清单一致（默认按滴答标准向白色提亮 60%）|

示例：

```markdown
::核心交互::
=={#57dee2}核心交互==
```

- 阅读视图与实时预览（Live Preview）均可正常渲染；光标进入高亮时展开显示原始源码，手感与原生 `==高亮==` 一致。
- 行内代码、代码块、数学公式、链接内部不会被误处理。
- 设置中可调整「高亮提亮比例」（0-100%，默认 60% 与滴答清单一致）。

## 安装

### 方法一：Obsidian 社区插件市场（上架后）

设置 → 第三方插件 → 浏览 → 搜索「obsidian-dida365-renderor」→ 安装 → 启用。

### 方法二：手动安装（当前推荐）

1. 下载最新 [Release](https://github.com/ADE150/obsidian-dida365-renderor/releases) 中的 `main.js`、`manifest.json`、`styles.css` 三个文件。
2. 在笔记库目录下创建 `.obsidian/plugins/obsidian-dida365-renderor/`，把三个文件放进去。
3. 重新加载 Obsidian（设置 → 关于 → 重新加载 Obsidian，或直接重启）。
4. 设置 → 第三方插件 → 启用「obsidian-dida365-renderor」。

### 方法三：BRAT

1. 安装 [BRAT](https://github.com/TfTHacker/obsidian42-brat) 插件。
2. 添加仓库 `ADE150/obsidian-dida365-renderor` 并安装。

## 反馈

遇到问题欢迎在 [GitHub Issues](https://github.com/ADE150/obsidian-dida365-renderor/issues) 反馈。

## 开发

```bash
npm install
npm run build   # 构建 main.js
npm test        # 单元测试
```
