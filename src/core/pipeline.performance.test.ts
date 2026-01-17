import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runPipeline } from './pipeline.js';
import * as userInput from '../user-input/index.js';
import * as contentModeration from '../content-moderation/index.js';
import * as scriptGeneration from '../script-generation/index.js';
import * as visualGeneration from '../visual-generation/index.js';
import * as audioGeneration from '../audio-generation/index.js';
import * as videoSynthesis from '../video-synthesis/index.js';
import * as shareExport from '../share-export/index.js';

// Mock dependencies
vi.mock('../user-input/index.js');
vi.mock('../content-moderation/index.js');
vi.mock('../script-generation/index.js');
vi.mock('../visual-generation/index.js');
vi.mock('../audio-generation/index.js');
vi.mock('../video-synthesis/index.js');
vi.mock('../share-export/index.js');

describe('Pipeline Performance Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Setup successful mocks
    vi.spyOn(userInput, 'processUserInput').mockReturnValue({
      text: 'test',
      sanitized: 'test',
    });
    vi.spyOn(contentModeration, 'moderateContent').mockResolvedValue({
      approved: true,
    });
    vi.spyOn(scriptGeneration, 'generateScript').mockResolvedValue({
      success: true,
      script: {
        panels: Array(4).fill(null).map((_, i) => ({
          panelNumber: i + 1,
          scene: `scene${i}`,
          narration: `narration${i}`,
          visualElements: [`element${i}`],
        })),
        style: 'test',
      },
    });
    vi.spyOn(visualGeneration, 'generateImages').mockResolvedValue({
      success: true,
      imagePaths: ['1.png', '2.png', '3.png', '4.png'],
    });
    vi.spyOn(audioGeneration, 'generateAudio').mockResolvedValue({
      success: true,
      audioPath: 'audio.mp3',
    });
    vi.spyOn(videoSynthesis, 'synthesizeVideo').mockResolvedValue({
      success: true,
      videoPath: 'video.mp4',
    });
    vi.spyOn(shareExport, 'prepareVideoForDownload').mockResolvedValue({
      success: true,
      downloadPath: 'output/video.mp4',
    });
  });

  it('should complete pipeline within reasonable time', async () => {
    const startTime = Date.now();
    const result = await runPipeline('test');
    const duration = Date.now() - startTime;

    expect(result.success).toBe(true);
    // 在测试环境中，由于是mock，应该很快完成
    expect(duration).toBeLessThan(1000); // 1秒内完成（mock环境）
  });

  it('should handle concurrent requests', async () => {
    const promises = Array(5).fill(null).map(() => runPipeline('test'));
    const results = await Promise.all(promises);

    expect(results.length).toBe(5);
    results.forEach(result => {
      expect(result.success).toBe(true);
    });
  });

  it('should track progress accurately', async () => {
    const progressStages: string[] = [];
    await runPipeline('test', (progress) => {
      progressStages.push(progress.stage);
    });

    // 应该包含所有主要阶段
    expect(progressStages).toContain('处理用户输入');
    expect(progressStages).toContain('内容审核');
    expect(progressStages).toContain('生成剧本');
    expect(progressStages).toContain('生成画面');
    expect(progressStages).toContain('生成音频');
    expect(progressStages).toContain('合成视频');
    expect(progressStages).toContain('准备完成');
  });
});
