import { describe, it, expect, beforeEach } from 'vitest';
import { initConfig, resetConfig } from './index.js';

describe('Config Management', () => {
  beforeEach(() => {
    // 清理环境变量
    delete process.env.TENCENT_SECRET_ID;
    delete process.env.TENCENT_SECRET_KEY;
    delete process.env.TENCENT_REGION;
    delete process.env.HUNYUAN_MODEL_SCRIPT;
    delete process.env.HUNYUAN_MODEL_IMAGE;
    delete process.env.HUNYUAN_MODEL_TTS;
    delete process.env.HUNYUAN_MODEL_MODERATION;
    
    // 重置配置实例
    resetConfig();
  });

  it('should load configuration from environment variables', () => {
    process.env.TENCENT_SECRET_ID = 'test-id';
    process.env.TENCENT_SECRET_KEY = 'test-key';
    process.env.TENCENT_REGION = 'ap-beijing';
    process.env.HUNYUAN_MODEL_SCRIPT = 'hunyuan-lite';
    process.env.HUNYUAN_MODEL_IMAGE = 'hunyuan-image';
    process.env.HUNYUAN_MODEL_TTS = 'hunyuan-tts';
    process.env.HUNYUAN_MODEL_MODERATION = 'hunyuan-moderation';

    const config = initConfig();
    expect(config.hunyuan.secretId).toBe('test-id');
    expect(config.hunyuan.region).toBe('ap-beijing');
  });

  it('should throw error when required keys are missing', () => {
    expect(() => initConfig()).toThrow('Missing required environment variables');
  });

  it('should validate region', () => {
    process.env.TENCENT_SECRET_ID = 'test-id';
    process.env.TENCENT_SECRET_KEY = 'test-key';
    process.env.TENCENT_REGION = 'invalid-region';
    process.env.HUNYUAN_MODEL_SCRIPT = 'hunyuan-lite';
    process.env.HUNYUAN_MODEL_IMAGE = 'hunyuan-image';
    process.env.HUNYUAN_MODEL_TTS = 'hunyuan-tts';
    process.env.HUNYUAN_MODEL_MODERATION = 'hunyuan-moderation';

    expect(() => initConfig()).toThrow('Invalid TENCENT_REGION');
  });
});
