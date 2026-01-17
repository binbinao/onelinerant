import { processUserInput } from '../user-input/index.js';
import { moderateContent } from '../content-moderation/index.js';
import { generateScript } from '../script-generation/index.js';
import { generateImages } from '../visual-generation/index.js';
import { generateAudio } from '../audio-generation/index.js';
import { synthesizeVideo } from '../video-synthesis/index.js';
import { prepareVideoForDownload } from '../share-export/index.js';
import * as path from 'path';
import * as os from 'os';

export interface PipelineResult {
  success: boolean;
  videoPath?: string;
  error?: string;
  stage?: string;
}

export interface PipelineProgress {
  stage: string;
  progress: number; // 0-100
}

export async function runPipeline(
  userInput: string,
  onProgress?: (progress: PipelineProgress) => void
): Promise<PipelineResult> {
  const tempDir = path.join(os.tmpdir(), `complaint-drama-${Date.now()}`);

  try {
    // 1. 用户输入处理
    onProgress?.({ stage: '处理用户输入', progress: 10 });
    const input = processUserInput(userInput);

    // 2. 内容审核
    onProgress?.({ stage: '内容审核', progress: 20 });
    const moderation = await moderateContent(input.sanitized);
    if (!moderation.approved) {
      return {
        success: false,
        error: moderation.reason || '内容审核未通过',
        stage: 'content-moderation',
      };
    }

    // 3. 剧本生成
    onProgress?.({ stage: '生成剧本', progress: 30 });
    const scriptResult = await generateScript(input.sanitized);
    if (!scriptResult.success) {
      return {
        success: false,
        error: scriptResult.error || '剧本生成失败',
        stage: 'script-generation',
      };
    }

    // 4. 视觉生成
    onProgress?.({ stage: '生成画面', progress: 50 });
    const imagesDir = path.join(tempDir, 'images');
    const imageResult = await generateImages(scriptResult.script.panels, imagesDir);
    if (!imageResult.success) {
      return {
        success: false,
        error: imageResult.error || '画面生成失败',
        stage: 'visual-generation',
      };
    }

    // 5. 音频生成
    onProgress?.({ stage: '生成音频', progress: 70 });
    const audioDir = path.join(tempDir, 'audio');
    const audioResult = await generateAudio(scriptResult.script.panels, audioDir);
    if (!audioResult.success) {
      return {
        success: false,
        error: audioResult.error || '音频生成失败',
        stage: 'audio-generation',
      };
    }
    // 音频可能为空（TTS 不可用时）
    const audioPath = audioResult.audioPath || '';

    // 6. 视频合成
    onProgress?.({ stage: '合成视频', progress: 85 });
    const videoPath = path.join(tempDir, 'output.mp4');
    const videoResult = await synthesizeVideo(
      imageResult.imagePaths,
      audioPath,
      videoPath,
      scriptResult.script.panels
    );
    if (!videoResult.success || !videoResult.videoPath) {
      return {
        success: false,
        error: videoResult.error || '视频合成失败',
        stage: 'video-synthesis',
      };
    }

    // 7. 准备下载
    onProgress?.({ stage: '准备完成', progress: 100 });
    const downloadDir = path.join(process.cwd(), 'output');
    const downloadResult = await prepareVideoForDownload(videoResult.videoPath, downloadDir);
    if (!downloadResult.success || !downloadResult.downloadPath) {
      return {
        success: false,
        error: downloadResult.error || '准备下载失败',
        stage: 'share-export',
      };
    }

    return {
      success: true,
      videoPath: downloadResult.downloadPath,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
