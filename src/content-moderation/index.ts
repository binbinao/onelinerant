import { ModerationResult } from '../types/content-moderation.js';
import { SimpleKeywordFilter } from './keywords.js';
import { getConfig } from '../config/index.js';
import { createHunyuanClient } from '../config/hunyuan-client.js';

const keywordFilter = new SimpleKeywordFilter();

export async function moderateContent(text: string): Promise<ModerationResult> {
  // 第一层：关键词过滤
  if (keywordFilter.check(text)) {
    const matched = keywordFilter.getMatchedKeywords(text);
    return {
      approved: false,
      reason: `内容包含敏感词: ${matched.join(', ')}`,
      confidence: 1.0,
    };
  }

  // 第二层：AI审核
  try {
    const config = getConfig();
    const client = createHunyuanClient(config.hunyuan);
    
    // 调用混元内容审核API
    const result = await client.moderateContent(text, config.hunyuan.modelModeration);
    
    if (result.approved) {
      return {
        approved: true,
        confidence: 0.9,
      };
    } else {
      return {
        approved: false,
        reason: result.reason || '内容审核未通过',
        confidence: 0.9,
      };
    }
  } catch (error) {
    // 如果API调用失败，回退到关键词过滤结果
    console.error('Content moderation API failed:', error);
    return {
      approved: true, // 保守策略：API失败时允许通过
      reason: '审核服务暂时不可用，已通过基础检查',
      confidence: 0.5,
    };
  }
}
