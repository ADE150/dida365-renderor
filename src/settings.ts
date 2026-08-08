import { App, PluginSettingTab, Setting } from "obsidian";
import type Dida365RendererPlugin from "./main";

export interface DidaSettings {
  /** 6 位 RGB 高亮的提亮比例（0-100，60 = 滴答清单标准） */
  lighten: number;
}

export const DEFAULT_SETTINGS: DidaSettings = {
  lighten: 60,
};

export class DidaSettingsTab extends PluginSettingTab {
  constructor(app: App, private plugin: Dida365RendererPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("高亮提亮比例")
      .setDesc(
        "0% = 原色；60% = 与滴答清单一致（保持色相与饱和度，只把明度向白色推进）；100% = 纯白。自带透明度的 4/8 位颜色不受影响。"
      )
      .addSlider((slider) =>
        slider
          .setLimits(0, 100, 5)
          .setValue(this.plugin.settings.lighten)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.lighten = value;
            await this.plugin.saveSettings();
            this.plugin.refreshHighlightEditors();
          })
      );
  }
}
