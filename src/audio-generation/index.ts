import { Panel } from '../types/script.js';
import { getConfig } from '../config/index.js';
import { createHunyuanClient } from '../config/hunyuan-client.js';
import * as fs from 'fs/promises';
import * as path from 'path';
import ffmpeg from 'fluent-ffmpeg';

export interface AudioGenerationResult {
  success: boolean;
  audioPath?: string;
  error?: string;
}

export async function generateAudio(panels: Panel[], outputDir: string): Promise<AudioGenerationResult> {
  const config = getConfig();
  const client = createHunyuanClient(config.hunyuan);
  const audioSegments: string[] = [];

  await fs.mkdir(outputDir, { recursive: true });

  // 检查是否跳过 TTS（用于测试或 TTS 不可用时）
  const skipTTS = process.env.SKIP_TTS === 'true';
  if (skipTTS) {
    console.log('TTS is skipped (SKIP_TTS=true), returning empty audio');
    return {
      success: true,
      audioPath: undefined, // 没有音频
    };
  }

  for (const panel of panels) {
    const text = panel.narration || panel.dialogue || '';
    if (!text) continue;

    try {
      // 调用TTS API
      const audioData = await client.generateTTS(text, config.hunyuan.modelTTS);
      
      // 保存音频数据
      const segmentPath = path.join(outputDir, `audio-${panel.panelNumber}.mp3`);
      await fs.writeFile(segmentPath, audioData);
      audioSegments.push(segmentPath);
    } catch (error) {
      // 如果 TTS 失败，继续生成视频但没有音频
      console.error(`TTS failed for panel ${panel.panelNumber}:`, error);
      console.log('Continuing without audio for this panel...');
      // 不返回错误，继续处理
    }
  }

  // 如果没有音频片段，返回成功但没有音频
  if (audioSegments.length === 0) {
    console.log('No audio segments generated, video will be silent');
    return {
      success: true,
      audioPath: undefined,
    };
  }

  // 如果只有一个音频片段，直接使用
  if (audioSegments.length === 1) {
    return {
      success: true,
      audioPath: audioSegments[0],
    };
  }

  const finalAudioPath = path.join(outputDir, 'final-audio.mp3');
  try {
    await mergeAudioSegments(audioSegments, finalAudioPath);
    return {
      success: true,
      audioPath: finalAudioPath,
    };
  } catch (error) {
    console.error('Audio merge failed:', error);
    // 合并失败，使用第一个音频
    return {
      success: true,
      audioPath: audioSegments[0],
    };
  }
}

async function mergeAudioSegments(segments: string[], outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    let command = ffmpeg();

    // 添加所有音频片段
    for (const segment of segments) {
      command = command.input(segment);
    }

    // 合并音频
    command
      .complexFilter([
        `[0:a][1:a][2:a][3:a]concat=n=${segments.length}:v=0:a=1[out]`,
      ])
      .outputOptions([
        '-map [out]',
        '-c:a libmp3lame',
        '-b:a 128k',
      ])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}
