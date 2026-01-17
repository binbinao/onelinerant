import dotenv from 'dotenv';
import { AppConfig, HunyuanConfig } from '../types/config.js';

dotenv.config();

const ALLOWED_REGIONS = ['ap-beijing', 'ap-shanghai', 'ap-guangzhou', 'ap-chengdu'];
const ALLOWED_MODELS = ['hunyuan-lite', 'hunyuan-pro', 'hunyuan-image', 'hunyuan-tts', 'hunyuan-moderation'];

function validateConfig(): AppConfig {
  const requiredKeys = [
    'TENCENT_SECRET_ID',
    'TENCENT_SECRET_KEY',
    'TENCENT_REGION',
    'HUNYUAN_MODEL_SCRIPT',
    'HUNYUAN_MODEL_IMAGE',
    'HUNYUAN_MODEL_TTS',
    'HUNYUAN_MODEL_MODERATION',
  ];

  const missingKeys: string[] = [];
  for (const key of requiredKeys) {
    if (!process.env[key] || process.env[key]?.trim() === '') {
      missingKeys.push(key);
    }
  }

  if (missingKeys.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingKeys.join(', ')}\n` +
      'Please check your .env file.'
    );
  }

  const region = process.env.TENCENT_REGION!;
  if (!ALLOWED_REGIONS.includes(region)) {
    throw new Error(
      `Invalid TENCENT_REGION: ${region}. Allowed values: ${ALLOWED_REGIONS.join(', ')}`
    );
  }

  const models = [
    process.env.HUNYUAN_MODEL_SCRIPT!,
    process.env.HUNYUAN_MODEL_IMAGE!,
    process.env.HUNYUAN_MODEL_TTS!,
    process.env.HUNYUAN_MODEL_MODERATION!,
  ];

  for (const model of models) {
    if (!ALLOWED_MODELS.includes(model)) {
      console.warn(`Warning: Model ${model} is not in the allowed list. Proceeding anyway.`);
    }
  }

  const hunyuanConfig: HunyuanConfig = {
    secretId: process.env.TENCENT_SECRET_ID!,
    secretKey: process.env.TENCENT_SECRET_KEY!,
    region,
    modelScript: process.env.HUNYUAN_MODEL_SCRIPT!,
    modelImage: process.env.HUNYUAN_MODEL_IMAGE!,
    modelTTS: process.env.HUNYUAN_MODEL_TTS!,
    modelModeration: process.env.HUNYUAN_MODEL_MODERATION!,
  };

  const config: AppConfig = {
    hunyuan: hunyuanConfig,
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  };

  return config;
}

let configInstance: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (!configInstance) {
    configInstance = validateConfig();
  }
  return configInstance;
}

export function initConfig(): AppConfig {
  // 重置实例以允许重新验证
  configInstance = null;
  return getConfig();
}

// 用于测试：重置配置实例
export function resetConfig(): void {
  configInstance = null;
}
