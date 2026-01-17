import * as path from 'path';
import * as fs from 'fs/promises';
import ffmpeg from 'fluent-ffmpeg';

export interface VideoSynthesisResult {
  success: boolean;
  videoPath?: string;
  error?: string;
}

export async function synthesizeVideo(
  imagePaths: string[],
  audioPath: string,
  outputPath: string,
  _panels: Array<{ narration?: string; dialogue?: string }>
): Promise<VideoSynthesisResult> {
  try {
    // 确保输出目录存在
    const outputDir = path.dirname(outputPath);
    await fs.mkdir(outputDir, { recursive: true });

    const hasAudio = audioPath && await fs.access(audioPath).then(() => true).catch(() => false);
    const panelDuration = 3; // 每格3秒

    return new Promise((resolve) => {
      let command = ffmpeg();

      // 添加图片序列，每张图片显示指定时长
      for (let i = 0; i < imagePaths.length; i++) {
        command = command
          .input(imagePaths[i])
          .inputOptions(['-loop', '1', '-t', String(panelDuration)]);
      }

      // 添加音频（如果有）
      if (hasAudio) {
        command = command.input(audioPath);
      }

      // 简化的 filter_complex：缩放并拼接图片
      const numImages = imagePaths.length;
      const scaleFilters = [];
      const concatInputs = [];
      
      for (let i = 0; i < numImages; i++) {
        scaleFilters.push(`[${i}:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2[v${i}]`);
        concatInputs.push(`[v${i}]`);
      }

      const filterComplex = [
        ...scaleFilters,
        `${concatInputs.join('')}concat=n=${numImages}:v=1:a=0[outv]`
      ].join(';');

      const outputOptions = [
        '-map', '[outv]',
        '-c:v', 'libopenh264',
        '-pix_fmt', 'yuv420p',
        '-r', '24',
      ];

      // 如果有音频，添加音频流
      if (hasAudio) {
        outputOptions.push('-map', `${numImages}:a`, '-c:a', 'aac', '-b:a', '128k', '-shortest');
      }

      command
        .complexFilter(filterComplex)
        .outputOptions(outputOptions)
        .output(outputPath)
        .on('end', () => {
          resolve({
            success: true,
            videoPath: outputPath,
          });
        })
        .on('error', (err) => {
          resolve({
            success: false,
            error: `Video synthesis failed: ${err.message}`,
          });
        })
        .run();
    });
  } catch (error) {
    return {
      success: false,
      error: `Video synthesis error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

// 添加字幕功能（基础实现）
export async function addSubtitles(
  videoPath: string,
  outputPath: string,
  panels: Array<{ narration?: string; dialogue?: string; panelNumber: number }>
): Promise<VideoSynthesisResult> {
  try {
    const subtitles: string[] = [];
    let startTime = 0;
    const panelDuration = 4; // 每格4秒

    for (const panel of panels) {
      const text = panel.narration || panel.dialogue || '';
      if (text) {
        subtitles.push(`${startTime},${startTime + panelDuration},${text}`);
      }
      startTime += panelDuration;
    }

    // 创建字幕文件
    const subtitlePath = videoPath.replace('.mp4', '.srt');
    const srtContent = subtitles.map((sub, index) => 
      `${index + 1}\n${sub.replace(',', ' --> ')}\n${sub.split(',')[2]}\n`
    ).join('\n');
    await fs.writeFile(subtitlePath, srtContent);

    return new Promise((resolve) => {
      ffmpeg(videoPath)
        .outputOptions([
          '-vf', `subtitles=${subtitlePath}:force_style='FontSize=24,PrimaryColour=&Hffffff,OutlineColour=&H000000,Outline=2'`,
        ])
        .output(outputPath)
        .on('end', () => {
          resolve({
            success: true,
            videoPath: outputPath,
          });
        })
        .on('error', (err) => {
          resolve({
            success: false,
            error: `Subtitle addition failed: ${err.message}`,
          });
        })
        .run();
    });
  } catch (error) {
    return {
      success: false,
      error: `Subtitle error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
