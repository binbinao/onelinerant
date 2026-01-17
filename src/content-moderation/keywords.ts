// 基础敏感词列表（MVP阶段简化版）
const SENSITIVE_KEYWORDS = [
  '暴力',
  '色情',
  '政治',
  '歧视',
  '仇恨',
  // 可以根据需要扩展
];

export class SimpleKeywordFilter {
  private keywords: string[];

  constructor(keywords: string[] = SENSITIVE_KEYWORDS) {
    this.keywords = keywords.map(k => k.toLowerCase());
  }

  check(text: string): boolean {
    const lowerText = text.toLowerCase();
    return this.keywords.some(keyword => lowerText.includes(keyword));
  }

  getMatchedKeywords(text: string): string[] {
    const lowerText = text.toLowerCase();
    return this.keywords.filter(keyword => lowerText.includes(keyword));
  }
}
