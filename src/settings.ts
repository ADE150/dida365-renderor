import { App, PluginSettingTab, Setting } from "obsidian";
import type Dida365RendererPlugin from "./main";

export interface DidaSettings {
  /** 6 位 RGB 高亮的默认不透明度（0-100） */
  opacity: number;
}

export const DEFAULT_SETTINGS: DidaSettings = {
  opacity: 100,
};

export class DidaSettingsTab extends PluginSettingTab {
  constructor(app: App, private plugin: Dida365RendererPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("6 位 RGB 高亮的不透明度")
      .setDesc(
        "应用于 =={#57dee2}文本== 这类不带透明度的颜色。自带透明度的 4/8 位颜色不受影响。"
      )
      .addSlider((slider) =>
        slider
          .setLimits(0, 100, 5)
          .setValue(this.plugin.settings.opacity)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.opacity = value;
            await this.plugin.saveSettings();
            this.plugin.refreshHighlightEditors();
          })
      );
  }
}
