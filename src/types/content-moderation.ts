export interface ModerationResult {
  approved: boolean;
  reason?: string;
  confidence?: number;
}

export interface KeywordFilter {
  check(text: string): boolean;
  getMatchedKeywords(text: string): string[];
}
