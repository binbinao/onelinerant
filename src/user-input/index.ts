import { UserInput, InputValidationResult } from '../types/user-input.js';

const MIN_LENGTH = 1;
const MAX_LENGTH = 500;

export function sanitizeInput(text: string): string {
  // 移除控制字符，保留换行符和基本标点
  return text
    .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}

export function validateInput(text: string): InputValidationResult {
  if (!text || text.trim().length === 0) {
    return {
      valid: false,
      error: '输入不能为空，请提供您的吐槽内容',
    };
  }

  const sanitized = sanitizeInput(text);

  if (sanitized.length < MIN_LENGTH) {
    return {
      valid: false,
      error: '输入内容太短，请至少输入1个字符',
    };
  }

  if (sanitized.length > MAX_LENGTH) {
    return {
      valid: false,
      error: `输入内容太长，最多支持${MAX_LENGTH}个字符`,
    };
  }

  return { valid: true };
}

export function processUserInput(text: string): UserInput {
  const validation = validateInput(text);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const sanitized = sanitizeInput(text);
  return {
    text: text.trim(),
    sanitized,
  };
}
