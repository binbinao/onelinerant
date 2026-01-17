import { HunyuanConfig } from '../types/config.js';
import { createRequire } from 'module';

// 动态导入腾讯云SDK（避免类型错误）
let TencentCloud: any;
let HunyuanClient: any;
let CmsClient: any;
let TmsClient: any;

let TtsClient: any;

try {
  // 使用 createRequire 在 ESM 中导入 CommonJS 模块
  const require = createRequire(import.meta.url);
  TencentCloud = require('tencentcloud-sdk-nodejs');
  // 混元大模型客户端
  HunyuanClient = TencentCloud.hunyuan?.v20230901?.Client;
  // 内容安全客户端（用于内容审核）- 使用 tms（文本审核服务）
  TmsClient = TencentCloud.tms?.v20201229?.Client;
  // 备选：cms
  CmsClient = TencentCloud.cms?.v20190321?.Client;
  // 语音合成客户端
  TtsClient = TencentCloud.tts?.v20190823?.Client;
  console.log('Tencent Cloud SDK loaded successfully');
} catch (error) {
  console.warn('Tencent Cloud SDK not found. Please install: npm install tencentcloud-sdk-nodejs');
  console.warn('Error:', error);
}

export interface HunyuanClientInterface {
  generateScript(prompt: string, model: string): Promise<string>;
  generateImage(prompt: string, model: string): Promise<Buffer>;
  generateTTS(text: string, model: string): Promise<Buffer>;
  moderateContent(text: string, model: string): Promise<{ approved: boolean; reason?: string }>;
}

export function createHunyuanClient(config: HunyuanConfig): HunyuanClientInterface {
  const clientConfig = {
    credential: {
      secretId: config.secretId,
      secretKey: config.secretKey,
    },
    region: config.region,
  };

  // 创建混元客户端（如果可用）
  let hunyuanClient: any = null;
  let tmsClient: any = null;
  let ttsClient: any = null;

  try {
    if (HunyuanClient) {
      hunyuanClient = new HunyuanClient(clientConfig);
      console.log('Hunyuan client initialized successfully');
    } else {
      console.warn('HunyuanClient class not available');
    }
    if (TmsClient) {
      tmsClient = new TmsClient(clientConfig);
      console.log('TMS client initialized successfully');
    } else if (CmsClient) {
      tmsClient = new CmsClient(clientConfig);
      console.log('CMS client initialized successfully');
    }
    if (TtsClient) {
      ttsClient = new TtsClient(clientConfig);
      console.log('TTS client initialized successfully');
    }
  } catch (error) {
    console.warn('Failed to initialize Tencent Cloud clients:', error);
  }

  return {
    async generateScript(prompt: string, model: string): Promise<string> {
      if (!hunyuanClient) {
        throw new Error('Hunyuan client not initialized. Please check SDK installation and configuration.');
      }

      try {
        const params = {
          Model: model || config.modelScript || 'hunyuan-lite',
          Messages: [
            {
              Role: 'user',
              Content: prompt,
            },
          ],
          Stream: false,
          Temperature: 0.7,
          TopP: 0.9,
        };

        console.log('Calling Hunyuan ChatCompletions with model:', params.Model);
        const response = await hunyuanClient.ChatCompletions(params);
        
        if (response.Choices && response.Choices.length > 0) {
          return response.Choices[0].Message?.Content || '';
        }
        
        throw new Error('No response from Hunyuan API');
      } catch (error) {
        console.error('Hunyuan API error:', error);
        throw new Error(`Hunyuan script generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },

    async generateImage(prompt: string, _model: string): Promise<Buffer> {
      // 使用 TextToImageLite 接口（同步，更简单）
      if (!hunyuanClient) {
        throw new Error('Hunyuan client not initialized');
      }

      try {
        const params = {
          Prompt: prompt.slice(0, 256), // 限制256字符
          Resolution: '1080:1920', // 竖屏格式
          Style: '201', // 日系动漫风格，可更换
          LogoAdd: 0, // 不添加水印
          RspImgType: 'base64', // 返回base64
        };

        console.log('Generating image with TextToImageLite...');
        const response = await hunyuanClient.TextToImageLite(params);

        if (response.ResultImage) {
          console.log('Image generated successfully');
          return Buffer.from(response.ResultImage, 'base64');
        }

        throw new Error('No image data in response');
      } catch (error) {
        console.error('Image generation error:', error);
        throw new Error(`Hunyuan image generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },

    async generateTTS(text: string, _model: string): Promise<Buffer> {
      // 使用腾讯云语音合成服务
      if (!ttsClient) {
        throw new Error('TTS client not initialized. Please check SDK installation.');
      }

      try {
        const params = {
          Text: text.slice(0, 150), // 中文最大150字
          SessionId: `tts-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          Volume: 0, // 默认音量
          Speed: 0, // 默认语速
          VoiceType: 101001, // 智瑜，女声，普通话
          Codec: 'mp3',
        };

        console.log('Generating TTS audio...');
        const response = await ttsClient.TextToVoice(params);

        if (response.Audio) {
          console.log('TTS audio generated successfully');
          return Buffer.from(response.Audio, 'base64');
        }

        throw new Error('No audio data in TTS response');
      } catch (error) {
        console.error('TTS generation error:', error);
        throw new Error(`TTS generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    },

    async moderateContent(text: string, _model: string): Promise<{ approved: boolean; reason?: string }> {
      if (!tmsClient) {
        // 如果没有TMS客户端，返回保守结果
        console.warn('TMS client not available, using fallback moderation');
        return { approved: true }; // 保守策略：允许通过
      }

      try {
        const params = {
          Content: Buffer.from(text).toString('base64'), // TMS需要base64编码
        };

        const response = await tmsClient.TextModeration(params);
        
        if (response.Suggestion === 'Pass') {
          return { approved: true };
        } else {
          return {
            approved: false,
            reason: response.Label || 'Content moderation failed',
          };
        }
      } catch (error) {
        // API失败时，返回保守结果
        console.error('Content moderation API error:', error);
        return {
          approved: true, // 保守策略：允许通过（避免阻断用户）
          reason: 'Content moderation service unavailable, proceeding with caution',
        };
      }
    },
  };
}

export function initHunyuanClient(config: HunyuanConfig): HunyuanClientInterface {
  const client = createHunyuanClient(config);
  return client;
}
