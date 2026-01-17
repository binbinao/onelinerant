import { describe, it, expect, vi, beforeEach } from 'vitest';
import { runPipeline } from './pipeline.js';
import * as userInput from '../user-input/index.js';
import * as contentModeration from '../content-moderation/index.js';
import * as scriptGeneration from '../script-generation/index.js';
import * as visualGeneration from '../visual-generation/index.js';
import * as audioGeneration from '../audio-generation/index.js';
import * as videoSynthesis from '../video-synthesis/index.js';

// Mock dependencies
vi.mock('../user-input/index.js');
vi.mock('../content-moderation/index.js');
vi.mock('../script-generation/index.js');
vi.mock('../visual-generation/index.js');
vi.mock('../audio-generation/index.js');
vi.mock('../video-synthesis/index.js');
vi.mock('../share-export/index.js');

describe('Pipeline Error Scenarios', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle user input validation error', async () => {
    vi.spyOn(userInput, 'processUserInput').mockImplementation(() => {
      throw new Error('Input validation failed');
    });

    const result = await runPipeline('');
    expect(result.success).toBe(false);
    expect(result.error).toContain('validation');
  });

  it('should handle content moderation rejection', async () => {
    vi.spyOn(userInput, 'processUserInput').mockReturnValue({
      text: 'test',
      sanitized: 'test',
    });
    vi.spyOn(contentModeration, 'moderateContent').mockResolvedValue({
      approved: false,
      reason: 'Contains sensitive content',
    });

    const result = await runPipeline('test');
    expect(result.success).toBe(false);
    expect(result.stage).toBe('content-moderation');
  });

  it('should handle script generation failure', async () => {
    vi.spyOn(userInput, 'processUserInput').mockReturnValue({
      text: 'test',
      sanitized: 'test',
    });
    vi.spyOn(contentModeration, 'moderateContent').mockResolvedValue({
      approved: true,
    });
    vi.spyOn(scriptGeneration, 'generateScript').mockResolvedValue({
      success: false,
      error: 'Script generation failed',
      script: { panels: [], style: '' },
    });

    const result = await runPipeline('test');
    expect(result.success).toBe(false);
    expect(result.stage).toBe('script-generation');
  });

  it('should handle visual generation failure', async () => {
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
        panels: [{ panelNumber: 1, scene: 'test', visualElements: [] }],
        style: 'test',
      },
    });
    vi.spyOn(visualGeneration, 'generateImages').mockResolvedValue({
      success: false,
      imagePaths: [],
      error: 'Image generation failed',
    });

    const result = await runPipeline('test');
    expect(result.success).toBe(false);
    expect(result.stage).toBe('visual-generation');
  });

  it('should handle audio generation failure', async () => {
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
        panels: [{ panelNumber: 1, scene: 'test', narration: 'test', visualElements: [] }],
        style: 'test',
      },
    });
    vi.spyOn(visualGeneration, 'generateImages').mockResolvedValue({
      success: true,
      imagePaths: ['image1.png'],
    });
    vi.spyOn(audioGeneration, 'generateAudio').mockResolvedValue({
      success: false,
      error: 'Audio generation failed',
    });

    const result = await runPipeline('test');
    expect(result.success).toBe(false);
    expect(result.stage).toBe('audio-generation');
  });

  it('should handle video synthesis failure', async () => {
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
        panels: [{ panelNumber: 1, scene: 'test', narration: 'test', visualElements: [] }],
        style: 'test',
      },
    });
    vi.spyOn(visualGeneration, 'generateImages').mockResolvedValue({
      success: true,
      imagePaths: ['image1.png'],
    });
    vi.spyOn(audioGeneration, 'generateAudio').mockResolvedValue({
      success: true,
      audioPath: 'audio.mp3',
    });
    vi.spyOn(videoSynthesis, 'synthesizeVideo').mockResolvedValue({
      success: false,
      error: 'Video synthesis failed',
    });

    const result = await runPipeline('test');
    expect(result.success).toBe(false);
    expect(result.stage).toBe('video-synthesis');
  });
});
