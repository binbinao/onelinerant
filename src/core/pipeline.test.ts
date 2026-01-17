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

describe('Pipeline Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should process valid input through full pipeline', async () => {
    // Mock successful processing
    vi.spyOn(userInput, 'processUserInput').mockReturnValue({
      text: 'test input',
      sanitized: 'test input',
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
            scene: 'test scene',
            narration: 'test narration',
            visualElements: ['element1'],
          },
          {
            panelNumber: 2,
            scene: 'test scene 2',
            narration: 'test narration 2',
            visualElements: ['element2'],
          },
          {
            panelNumber: 3,
            scene: 'test scene 3',
            narration: 'test narration 3',
            visualElements: ['element3'],
          },
          {
            panelNumber: 4,
            scene: 'test scene 4',
            narration: 'test narration 4',
            visualElements: ['element4'],
          },
        ],
        style: 'test style',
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

    const progressCallback = vi.fn();
    const result = await runPipeline('test input', progressCallback);

    expect(result.success).toBe(true);
    expect(progressCallback).toHaveBeenCalled();
  });

  it('should reject content that fails moderation', async () => {
    vi.spyOn(userInput, 'processUserInput').mockReturnValue({
      text: 'test input',
      sanitized: 'test input',
    });

    vi.spyOn(contentModeration, 'moderateContent').mockResolvedValue({
      approved: false,
      reason: '内容审核未通过：包含敏感内容',
    });

    const result = await runPipeline('test input');

    expect(result.success).toBe(false);
    expect(result.error).toContain('内容审核');
  });
});
