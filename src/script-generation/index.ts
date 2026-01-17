import { Script, ScriptGenerationResult } from '../types/script.js';
import { getConfig } from '../config/index.js';
import { createHunyuanClient } from '../config/hunyuan-client.js';
import { createScriptPrompt } from './prompt.js';

const MAX_RETRIES = 2;
const RETRY_DELAY = 1000; // 1 second

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function validateScript(script: any): script is Script {
  if (!script || typeof script !== 'object') {
    return false;
  }

  if (!Array.isArray(script.panels) || script.panels.length !== 4) {
    return false;
  }

  for (let i = 0; i < 4; i++) {
    const panel = script.panels[i];
    if (!panel || typeof panel !== 'object') {
      return false;
    }
    if (panel.panelNumber !== i + 1) {
      return false;
    }
    if (!panel.scene || typeof panel.scene !== 'string') {
      return false;
    }
    if (!Array.isArray(panel.visualElements)) {
      return false;
    }
    if (!panel.dialogue && !panel.narration) {
      return false;
    }
  }

  return true;
}

function parseScriptResponse(response: string): Script {
  try {
    // 尝试提取JSON（可能包含markdown代码块）
    let jsonStr = response.trim();
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    const parsed = JSON.parse(jsonStr);
    if (validateScript(parsed)) {
      return parsed;
    }
    throw new Error('Script structure validation failed');
  } catch (error) {
    throw new Error(`Failed to parse script: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function generateScript(userInput: string): Promise<ScriptGenerationResult> {
  const config = getConfig();
  const client = createHunyuanClient(config.hunyuan);
  const prompt = createScriptPrompt(userInput);

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        await delay(RETRY_DELAY * attempt); // 指数退避
      }

      // 调用混元LLM API
      try {
        const response = await client.generateScript(prompt, config.hunyuan.modelScript);
        
        // 解析响应
        const script = parseScriptResponse(response);
        return {
          script,
          success: true,
        };
      } catch (apiError) {
        // 如果API调用失败，记录错误但继续重试
        console.warn('Hunyuan API call failed, will retry:', apiError);
        throw apiError;
      }
      
      // 如果所有重试都失败，使用占位符数据（仅用于开发和测试）
      /* const mockResponse = JSON.stringify({
        panels: [
          {
            panelNumber: 1,
            scene: '办公室，深夜，只有主角在加班，电脑屏幕亮着',
            narration: '今天本来6点下班，老板在群里@我：这个方案今晚必须改完。',
            visualElements: ['办公室', '深夜', '电脑屏幕', '主角']
          },
          {
            panelNumber: 2,
            scene: '手机屏幕特写，群聊里不断弹出新消息',
            dialogue: '我刚想回"好的"，手一抖，点成了"滚"……',
            visualElements: ['手机屏幕', '群聊消息', '主角的手']
          },
          {
            panelNumber: 3,
            scene: '主角石化，老板头像上方出现"对方正在输入…"的提示',
            dialogue: '老板：年轻人，很有个性啊。',
            visualElements: ['主角石化表情', '老板头像', '输入提示']
          },
          {
            panelNumber: 4,
            scene: '主角面如死灰，旁边浮现巨大的文字气泡',
            narration: '于是，我默默撤回了那条"滚"，改成：好的老板，我马上改。',
            visualElements: ['主角表情', '文字气泡', '#当代社畜的命也是命#']
          }
        ],
        style: '社畜共情风'
      }); */
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');
      if (attempt === MAX_RETRIES) {
        break;
      }
    }
  }

  return {
    script: {
      panels: [],
      style: '',
    },
    success: false,
    error: lastError?.message || 'Failed to generate script after retries',
  };
}
