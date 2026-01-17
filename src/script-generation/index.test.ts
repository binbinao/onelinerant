import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateScript } from './index.js';
import { createScriptPrompt } from './prompt.js';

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

// Mock hunyuan client
const mockGenerateScript = vi.fn().mockResolvedValue(JSON.stringify({
  panels: [
    {
      panelNumber: 1,
      scene: '办公室，深夜，只有主角在加班',
      narration: '今天本来6点下班，老板在群里@我',
      visualElements: ['办公室', '电脑屏幕', '深夜'],
    },
    {
      panelNumber: 2,
      scene: '手机屏幕特写',
      narration: '我刚想回复，手一抖...',
      visualElements: ['手机', '群聊消息'],
    },
    {
      panelNumber: 3,
      scene: '主角石化',
      narration: '老板：年轻人，很有个性啊',
      visualElements: ['主角表情', '对话气泡'],
    },
    {
      panelNumber: 4,
      scene: '主角面如死灰',
      narration: '于是我默默改成：好的老板',
      visualElements: ['主角表情', '文字气泡'],
    },
  ],
  style: '社畜共情风',
}));

vi.mock('../config/hunyuan-client.js', () => ({
  createHunyuanClient: () => ({
    generateScript: mockGenerateScript,
    generateImage: vi.fn(),
    generateTTS: vi.fn(),
    moderateContent: vi.fn(),
  }),
}));

describe('Script Generation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createScriptPrompt', () => {
    it('should create a prompt with user input', () => {
      const prompt = createScriptPrompt('老板又在群里@我加班');
      expect(prompt).toContain('老板又在群里@我加班');
      expect(prompt).toContain('4格分镜剧本');
    });
  });

  describe('generateScript', () => {
    it('should generate a valid script structure', async () => {
      const result = await generateScript('老板又在群里@我加班');
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.script.panels).toHaveLength(4);
        expect(result.script.panels[0].panelNumber).toBe(1);
        expect(result.script.panels[0].scene).toBeDefined();
      }
    });

    it('should handle API errors gracefully', async () => {
      // Mock all retries to fail
      mockGenerateScript.mockRejectedValue(new Error('API Error'));
      const result = await generateScript('测试输入');
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toBeDefined();
      }
      // Reset mock to default behavior
      mockGenerateScript.mockResolvedValue(JSON.stringify({
        panels: [
          { panelNumber: 1, scene: 's', narration: 'n', visualElements: [] },
          { panelNumber: 2, scene: 's', narration: 'n', visualElements: [] },
          { panelNumber: 3, scene: 's', narration: 'n', visualElements: [] },
          { panelNumber: 4, scene: 's', narration: 'n', visualElements: [] },
        ],
        style: 'test',
      }));
    });

    it('should handle invalid JSON response', async () => {
      // Mock all retries to return invalid JSON
      mockGenerateScript.mockResolvedValue('invalid json');
      const result = await generateScript('测试输入');
      expect(result.success).toBe(false);
      // Reset mock
      mockGenerateScript.mockResolvedValue(JSON.stringify({
        panels: [
          { panelNumber: 1, scene: 's', narration: 'n', visualElements: [] },
          { panelNumber: 2, scene: 's', narration: 'n', visualElements: [] },
          { panelNumber: 3, scene: 's', narration: 'n', visualElements: [] },
          { panelNumber: 4, scene: 's', narration: 'n', visualElements: [] },
        ],
        style: 'test',
      }));
    });
  });
});
