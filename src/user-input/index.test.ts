import { describe, it, expect } from 'vitest';
import { processUserInput, validateInput, sanitizeInput } from './index.js';

describe('User Input', () => {
  describe('sanitizeInput', () => {
    it('should remove control characters', () => {
      const input = 'hello\x00world\x01';
      expect(sanitizeInput(input)).toBe('helloworld');
    });

    it('should trim whitespace', () => {
      const input = '  hello world  ';
      expect(sanitizeInput(input)).toBe('hello world');
    });
  });

  describe('validateInput', () => {
    it('should reject empty input', () => {
      const result = validateInput('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('不能为空');
    });

    it('should reject whitespace-only input', () => {
      const result = validateInput('   ');
      expect(result.valid).toBe(false);
    });

    it('should accept valid input', () => {
      const result = validateInput('老板又在群里@我加班');
      expect(result.valid).toBe(true);
    });

    it('should reject input exceeding max length', () => {
      const longInput = 'a'.repeat(501);
      const result = validateInput(longInput);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('太长');
    });
  });

  describe('processUserInput', () => {
    it('should process valid input', () => {
      const input = '老板又在群里@我加班';
      const result = processUserInput(input);
      expect(result.text).toBe(input);
      expect(result.sanitized).toBe(input);
    });

    it('should throw error for invalid input', () => {
      expect(() => processUserInput('')).toThrow();
    });
  });
});
