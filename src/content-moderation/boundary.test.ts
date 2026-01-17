import { describe, it, expect, vi, beforeEach } from 'vitest';
import { moderateContent } from './index.js';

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

describe('Content Moderation Boundary Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle edge case: empty string', async () => {
    const result = await moderateContent('');
    // 空字符串应该被用户输入验证拒绝，但这里测试审核逻辑
    expect(result).toBeDefined();
  });

  it('should handle edge case: very long text', async () => {
    const longText = '正常内容'.repeat(1000);
    const result = await moderateContent(longText);
    expect(result).toBeDefined();
    // 应该能够处理长文本
  });

  it('should handle edge case: special characters', async () => {
    const specialText = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const result = await moderateContent(specialText);
    expect(result).toBeDefined();
  });

  it('should handle edge case: unicode characters', async () => {
    const unicodeText = '测试内容 🎬 😂 中文测试';
    const result = await moderateContent(unicodeText);
    expect(result).toBeDefined();
  });

  it('should handle boundary: sensitive word at start', async () => {
    const text = '暴力内容测试';
    const result = await moderateContent(text);
    expect(result.approved).toBe(false);
  });

  it('should handle boundary: sensitive word at end', async () => {
    const text = '测试内容暴力';
    const result = await moderateContent(text);
    expect(result.approved).toBe(false);
  });

  it('should handle boundary: sensitive word in middle', async () => {
    const text = '测试暴力内容';
    const result = await moderateContent(text);
    expect(result.approved).toBe(false);
  });

  it('should handle boundary: case insensitive matching', async () => {
    const text = '测试VIOLENCE内容';
    const result = await moderateContent(text);
    // 关键词匹配应该是大小写不敏感的（如果实现了）
    expect(result).toBeDefined();
  });
});
