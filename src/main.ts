import { Plugin } from "obsidian";
import { processReadingView } from "./reading-view";

export default class Dida365RendererPlugin extends Plugin {
  async onload(): Promise<void> {
    this.registerMarkdownPostProcessor((el) => processReadingView(el));
  }
}
