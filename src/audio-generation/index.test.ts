import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { generateAudio } from './index.js';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

// Mock hunyuan client
const mockGenerateTTS = vi.fn().mockResolvedValue(Buffer.from('fake audio data'));

vi.mock('../config/hunyuan-client.js', () => ({
  createHunyuanClient: () => ({
    generateTTS: mockGenerateTTS,
    generateScript: vi.fn(),
    generateImage: vi.fn(),
    moderateContent: vi.fn(),
  }),
}));

// Mock config
vi.mock('../config/index.js', () => ({
  getConfig: () => ({
    hunyuan: {
      secretId: 'test-id',
      secretKey: 'test-key',
      region: 'ap-beijing',
      modelScript: 'hunyuan-lite',
      modelImage: 'hunyuan-image',
      modelTTS: 'hunyuan-tts',
      modelModeration: 'hunyuan-moderation',
    },
    port: 3000,
    nodeEnv: 'test',
  }),
}));

// Mock fluent-ffmpeg
vi.mock('fluent-ffmpeg', () => {
  const mockCommand = {
    input: vi.fn().mockReturnThis(),
    complexFilter: vi.fn().mockReturnThis(),
    outputOptions: vi.fn().mockReturnThis(),
    output: vi.fn().mockReturnThis(),
    on: vi.fn().mockImplementation(function(this: any, event: string, callback: Function) {
      if (event === 'end') {
        setTimeout(() => callback(), 10);
      }
      return this;
    }),
    run: vi.fn(),
  };
  return {
    default: vi.fn(() => mockCommand),
  };
});

describe('Audio Generation', () => {
  let testDir: string;

  const mockPanels = [
    {
      panelNumber: 1,
      scene: '办公室',
      narration: '今天本来6点下班',
      visualElements: ['办公室'],
    },
    {
      panelNumber: 2,
      scene: '手机屏幕',
      dialogue: '手一抖，点成了滚',
      visualElements: ['手机'],
    },
    {
      panelNumber: 3,
      scene: '主角石化',
      dialogue: '老板：年轻人，很有个性啊',
      visualElements: ['主角'],
    },
    {
      panelNumber: 4,
      scene: '主角面如死灰',
      narration: '于是我默默撤回',
      visualElements: ['主角'],
    },
  ];

  beforeEach(async () => {
    vi.clearAllMocks();
    testDir = path.join(os.tmpdir(), `test-audio-${Date.now()}`);
  });

  afterEach(async () => {
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch {
      // 忽略清理错误
    }
  });

  describe('generateAudio', () => {
    it('should generate audio for panels with text', async () => {
      const result = await generateAudio(mockPanels, testDir);

      expect(result.success).toBe(true);
      expect(result.audioPath).toBeDefined();
      expect(mockGenerateTTS).toHaveBeenCalledTimes(4);
    });

    it('should create output directory if not exists', async () => {
      await generateAudio(mockPanels, testDir);

      const stats = await fs.stat(testDir);
      expect(stats.isDirectory()).toBe(true);
    });

    it('should save audio segments with correct names', async () => {
      await generateAudio(mockPanels, testDir);

      // 检查是否创建了音频文件
      const files = await fs.readdir(testDir);
      expect(files).toContain('audio-1.mp3');
      expect(files).toContain('audio-2.mp3');
    });

    it('should handle API errors', async () => {
      mockGenerateTTS.mockRejectedValueOnce(new Error('TTS API Error'));

      const result = await generateAudio(mockPanels, testDir);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to generate audio');
    });

    it('should handle panels without text', async () => {
      const panelsWithoutText = [
        {
          panelNumber: 1,
          scene: '空场景',
          visualElements: [],
        },
      ];

      const result = await generateAudio(panelsWithoutText, testDir);

      // 没有文本的panel不会生成音频
      expect(result.success).toBe(false);
      expect(result.error).toContain('No audio segments');
    });

    it('should use narration when dialogue is not present', async () => {
      const panelWithNarration = [
        {
          panelNumber: 1,
          scene: '场景',
          narration: '这是旁白',
          visualElements: [],
        },
      ];

      await generateAudio(panelWithNarration, testDir);

      expect(mockGenerateTTS).toHaveBeenCalledWith('这是旁白', 'hunyuan-tts');
    });
  });
});
