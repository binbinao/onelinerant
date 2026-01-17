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

describe('Pipeline E2E Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should complete full pipeline successfully', async () => {
    // Setup mocks for successful flow
    vi.spyOn(userInput, 'processUserInput').mockReturnValue({
      text: '老板又在群里@我加班',
      sanitized: '老板又在群里@我加班',
    });

    vi.spyOn(contentModeration, 'moderateContent').mockResolvedValue({
      approved: true,
      confidence: 0.9,
    });

    vi.spyOn(scriptGeneration, 'generateScript').mockResolvedValue({
      success: true,
      script: {
        panels: [
          {
            panelNumber: 1,
            scene: '办公室，深夜',
            narration: '今天本来6点下班',
            visualElements: ['办公室', '深夜'],
          },
          {
            panelNumber: 2,
            scene: '手机屏幕',
            dialogue: '我刚想回"好的"',
            visualElements: ['手机', '屏幕'],
          },
          {
            panelNumber: 3,
            scene: '主角石化',
            dialogue: '老板：年轻人，很有个性啊',
            visualElements: ['主角', '表情'],
          },
          {
            panelNumber: 4,
            scene: '主角面如死灰',
            narration: '于是，我默默撤回了那条"滚"',
            visualElements: ['主角', '文字气泡'],
          },
        ],
        style: '社畜共情风',
      },
    });

    vi.spyOn(visualGeneration, 'generateImages').mockResolvedValue({
      success: true,
      imagePaths: ['image1.png', 'image2.png', 'image3.png', 'image4.png'],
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

    // Track progress
    const progressUpdates: Array<{ stage: string; progress: number }> = [];
    const result = await runPipeline('老板又在群里@我加班', (progress) => {
      progressUpdates.push(progress);
    });

    // Verify result
    expect(result.success).toBe(true);
    expect(result.videoPath).toBeDefined();

    // Verify progress updates
    expect(progressUpdates.length).toBeGreaterThan(0);
    expect(progressUpdates[0].progress).toBe(10);
    expect(progressUpdates[progressUpdates.length - 1].progress).toBe(100);

    // Verify all stages were called
    expect(userInput.processUserInput).toHaveBeenCalled();
    expect(contentModeration.moderateContent).toHaveBeenCalled();
    expect(scriptGeneration.generateScript).toHaveBeenCalled();
    expect(visualGeneration.generateImages).toHaveBeenCalled();
    expect(audioGeneration.generateAudio).toHaveBeenCalled();
    expect(videoSynthesis.synthesizeVideo).toHaveBeenCalled();
    expect(shareExport.prepareVideoForDownload).toHaveBeenCalled();
  });

  it('should handle real-world scenario: workplace complaint', async () => {
    const complaint = '今天又被老板要求加班，明明已经下班了';
    
    vi.spyOn(userInput, 'processUserInput').mockReturnValue({
      text: complaint,
      sanitized: complaint,
    });
    vi.spyOn(contentModeration, 'moderateContent').mockResolvedValue({
      approved: true,
    });
    vi.spyOn(scriptGeneration, 'generateScript').mockResolvedValue({
      success: true,
      script: {
        panels: Array(4).fill(null).map((_, i) => ({
          panelNumber: i + 1,
          scene: `场景${i + 1}`,
          narration: `旁白${i + 1}`,
          visualElements: [`元素${i + 1}`],
        })),
        style: '社畜共情风',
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

    const result = await runPipeline(complaint);
    expect(result.success).toBe(true);
  });
});
