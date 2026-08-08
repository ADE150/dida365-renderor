import { Plugin, MarkdownView } from "obsidian";
import { EditorView } from "@codemirror/view";
import { processReadingView } from "./reading-view";
import {
  didaHighlightExtension,
  setHighlightLighten,
  refreshDecorationEffect,
} from "./live-preview";
import { DidaSettingsTab, DEFAULT_SETTINGS, type DidaSettings } from "./settings";

export default class Dida365RendererPlugin extends Plugin {
  settings: DidaSettings = { ...DEFAULT_SETTINGS };

  async onload(): Promise<void> {
    await this.loadSettings();
    setHighlightLighten(this.settings.lighten);

    this.registerMarkdownPostProcessor((el) => processReadingView(el, this.settings.lighten));
    this.registerEditorExtension(didaHighlightExtension);

    this.refreshHighlightEditors();
    this.addSettingTab(new DidaSettingsTab(this.app, this));
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  /** 设置变更后，同步当前提亮比例并让所有打开的编辑器重算装饰。 */
  refreshHighlightEditors(): void {
    setHighlightLighten(this.settings.lighten);
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view as MarkdownView;
      const cm = (view.editor as unknown as { cm?: EditorView }).cm;
      cm?.dispatch({ effects: refreshDecorationEffect.of(null) });
    }
  }
}
