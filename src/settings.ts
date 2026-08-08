import { App, PluginSettingTab, Setting } from "obsidian";
import type Dida365RendererPlugin from "./main";

export interface DidaSettings {
  /** 6 位 RGB 高亮的颜色浓郁度（0-100，100 = 原色） */
  intensity: number;
}

export const DEFAULT_SETTINGS: DidaSettings = {
  intensity: 100,
};

export class DidaSettingsTab extends PluginSettingTab {
  constructor(app: App, private plugin: Dida365RendererPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("彩色高亮浓郁度")
      .setDesc(
        "100% = 鲜艳原色；调低后向 Obsidian 主题的默认高亮色柔和混合（不发灰）。自带透明度的 4/8 位颜色不受影响。"
      )
      .addSlider((slider) =>
        slider
          .setLimits(0, 100, 5)
          .setValue(this.plugin.settings.intensity)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.intensity = value;
            await this.plugin.saveSettings();
            this.plugin.refreshHighlightEditors();
          })
      );
  }
}
