import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { generateImages } from './index.js';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

// Mock hunyuan client
const mockGenerateImage = vi.fn().mockResolvedValue(Buffer.from('fake image data'));

vi.mock('../config/hunyuan-client.js', () => ({
  createHunyuanClient: () => ({
    generateImage: mockGenerateImage,
    generateScript: vi.fn(),
    generateTTS: vi.fn(),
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

describe('Visual Generation', () => {
  let testDir: string;

  const mockPanels = [
    {
      panelNumber: 1,
      scene: '办公室，深夜',
      narration: '今天本来6点下班',
      visualElements: ['办公室', '电脑'],
    },
    {
      panelNumber: 2,
      scene: '手机屏幕',
      dialogue: '手一抖，点成了滚',
      visualElements: ['手机', '群聊'],
    },
    {
      panelNumber: 3,
      scene: '主角石化',
      dialogue: '老板：年轻人，很有个性啊',
      visualElements: ['主角', '老板头像'],
    },
    {
      panelNumber: 4,
      scene: '主角面如死灰',
      narration: '于是我默默撤回',
      visualElements: ['主角', '文字气泡'],
    },
  ];

  beforeEach(async () => {
    vi.clearAllMocks();
    testDir = path.join(os.tmpdir(), `test-visual-${Date.now()}`);
  });

  afterEach(async () => {
    // 清理测试目录
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch {
      // 忽略清理错误
    }
  });

  describe('generateImages', () => {
    it('should generate images for all panels', async () => {
      const result = await generateImages(mockPanels, testDir);

      expect(result.success).toBe(true);
      expect(result.imagePaths).toHaveLength(4);
      expect(mockGenerateImage).toHaveBeenCalledTimes(4);
    });

    it('should create output directory if not exists', async () => {
      await generateImages(mockPanels, testDir);

      const stats = await fs.stat(testDir);
      expect(stats.isDirectory()).toBe(true);
    });

    it('should save images with correct names', async () => {
      const result = await generateImages(mockPanels, testDir);

      expect(result.imagePaths[0]).toContain('panel-1.png');
      expect(result.imagePaths[1]).toContain('panel-2.png');
      expect(result.imagePaths[2]).toContain('panel-3.png');
      expect(result.imagePaths[3]).toContain('panel-4.png');
    });

    it('should handle API errors', async () => {
      mockGenerateImage.mockRejectedValueOnce(new Error('API Error'));

      const result = await generateImages(mockPanels, testDir);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to generate image');
    });

    it('should include visual elements in prompt', async () => {
      await generateImages(mockPanels, testDir);

      const firstCall = mockGenerateImage.mock.calls[0][0];
      expect(firstCall).toContain('办公室');
      expect(firstCall).toContain('电脑');
    });

    it('should handle empty panels array', async () => {
      const result = await generateImages([], testDir);

      expect(result.success).toBe(true);
      expect(result.imagePaths).toHaveLength(0);
    });
  });
});
