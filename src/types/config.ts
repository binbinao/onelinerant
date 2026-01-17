export interface HunyuanConfig {
  secretId: string;
  secretKey: string;
  region: string;
  modelScript: string;
  modelImage: string;
  modelTTS: string;
  modelModeration: string;
}

export interface AppConfig {
  hunyuan: HunyuanConfig;
  port: number;
  nodeEnv: string;
}
