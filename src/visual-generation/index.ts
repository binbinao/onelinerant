import { Panel } from '../types/script.js';
import { getConfig } from '../config/index.js';
import { createHunyuanClient } from '../config/hunyuan-client.js';
import * as fs from 'fs/promises';
import * as path from 'path';

export interface ImageGenerationResult {
  success: boolean;
  imagePaths: string[];
  error?: string;
}

function createImagePrompt(panel: Panel): string {
  return `生成一张竖屏图片（1080x1920），场景：${panel.scene}。关键视觉元素：${panel.visualElements.join(', ')}。风格：写实风格，适合短视频。`;
}

export async function generateImages(panels: Panel[], outputDir: string): Promise<ImageGenerationResult> {
  const config = getConfig();
  const client = createHunyuanClient(config.hunyuan);
  const imagePaths: string[] = [];

  await fs.mkdir(outputDir, { recursive: true });

  for (let i = 0; i < panels.length; i++) {
    const panel = panels[i];
    const prompt = createImagePrompt(panel);

    try {
      // 调用混元文生图API
      const imageData = await client.generateImage(prompt, config.hunyuan.modelImage);
      
      // 保存图片数据
      const imagePath = path.join(outputDir, `panel-${panel.panelNumber}.png`);
      await fs.writeFile(imagePath, imageData);
      imagePaths.push(imagePath);
    } catch (error) {
      return {
        success: false,
        imagePaths: [],
        error: `Failed to generate image for panel ${panel.panelNumber}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  return {
    success: true,
    imagePaths,
  };
}
