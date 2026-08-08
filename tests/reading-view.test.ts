import { describe, it, expect } from "vitest";
import { processReadingView } from "../src/reading-view";

describe("processReadingView", () => {
  it("把 ::文本:: 转成默认 mark", () => {
    document.body.innerHTML = '<div id="root">::核心交互::</div>';
    processReadingView(document.getElementById("root")!);
    expect(document.getElementById("root")!.innerHTML).toBe("<mark>核心交互</mark>");
  });

  it("把已解析的 =={#hex}text== 去令牌并着色（提亮 0% = 原色）", () => {
    document.body.innerHTML = '<div id="root"><mark>{#57dee2}核心交互</mark></div>';
    processReadingView(document.getElementById("root")!, 0);
    const mark = document.getElementById("root")!.querySelector("mark")!;
    expect(mark.textContent).toBe("核心交互");
    expect(mark.getAttribute("style")).toContain("#57dee2");
  });

  it("普通 ==text== 的 mark（无令牌）不动", () => {
    document.body.innerHTML = '<div id="root"><mark>普通</mark></div>';
    processReadingView(document.getElementById("root")!);
    expect(document.getElementById("root")!.innerHTML).toBe("<mark>普通</mark>");
  });

  it("代码块内不处理", () => {
    document.body.innerHTML = '<div id="root"><code>::text::</code></div>';
    processReadingView(document.getElementById("root")!);
    expect(document.getElementById("root")!.innerHTML).toBe("<code>::text::</code>");
  });

  it("链接内不处理", () => {
    document.body.innerHTML = '<div id="root"><a>::text::</a></div>';
    processReadingView(document.getElementById("root")!);
    expect(document.getElementById("root")!.innerHTML).toBe("<a>::text::</a>");
  });

  it("支持嵌套在加粗内", () => {
    document.body.innerHTML = '<div id="root"><strong>::核心交互::</strong></div>';
    processReadingView(document.getElementById("root")!);
    expect(document.getElementById("root")!.innerHTML).toBe("<strong><mark>核心交互</mark></strong>");
  });

  it("一个文本节点内多个高亮逐个处理", () => {
    document.body.innerHTML = '<div id="root">::a:: b ::c::</div>';
    processReadingView(document.getElementById("root")!);
    expect(document.getElementById("root")!.innerHTML).toBe("<mark>a</mark> b <mark>c</mark>");
  });

  it("6 位颜色按设置的提亮比例渲染（60% → 滴答式提亮）", () => {
    document.body.innerHTML = '<div id="root"><mark>{#57dee2}核心交互</mark></div>';
    processReadingView(document.getElementById("root")!, 60);
    const mark = document.getElementById("root")!.querySelector("mark")!;
    expect(mark.getAttribute("style")).toContain("#bcf2f3");
  });

  it("实时预览环境（.cm-editor 内）不处理，交给 CM6 装饰", () => {
    document.body.innerHTML = '<div class="cm-editor"><div id="root">::text::</div></div>';
    processReadingView(document.getElementById("root")!);
    expect(document.getElementById("root")!.innerHTML).toBe("::text::");
  });
});
