import { Plugin } from "obsidian";

export default class Dida365RendererPlugin extends Plugin {
  async onload(): Promise<void> {
    console.log("dida365-renderor: 插件已加载");
  }
}
