import { describe, it, expect, vi, beforeEach } from 'vitest';
import { moderateContent } from './index.js';
import { SimpleKeywordFilter } from './keywords.js';

// Mock hunyuan client to avoid real API calls
vi.mock('../config/hunyuan-client.js', () => ({
  createHunyuanClient: () => ({
    moderateContent: vi.fn().mockResolvedValue({ approved: true }),
    generateScript: vi.fn(),
    generateImage: vi.fn(),
    generateTTS: vi.fn(),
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

describe('Content Moderation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('KeywordFilter', () => {
    it('should detect sensitive keywords', () => {
      const filter = new SimpleKeywordFilter(['暴力', '色情']);
      expect(filter.check('这是暴力内容')).toBe(true);
      expect(filter.check('正常内容')).toBe(false);
    });

    it('should return matched keywords', () => {
      const filter = new SimpleKeywordFilter(['暴力', '色情']);
      const matched = filter.getMatchedKeywords('这是暴力内容');
      expect(matched).toContain('暴力');
    });
  });

  describe('moderateContent', () => {
    it('should reject content with sensitive keywords', async () => {
      const result = await moderateContent('这是暴力内容');
      expect(result.approved).toBe(false);
      expect(result.reason).toContain('敏感词');
    });

    it('should approve safe content', async () => {
      const result = await moderateContent('老板又在群里@我加班');
      expect(result.approved).toBe(true);
    });
  });
});
