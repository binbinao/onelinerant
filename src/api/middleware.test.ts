import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { rateLimit, validateRequest } from './middleware.js';

describe('API Middleware', () => {
  describe('rateLimit', () => {
    let req: Partial<Request>;
    let res: Partial<Response>;
    let next: NextFunction;

    beforeEach(() => {
      req = {
        ip: '127.0.0.1',
      };
      res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      next = vi.fn();
    });

    it('should allow requests within rate limit', () => {
      for (let i = 0; i < 5; i++) {
        rateLimit(req as Request, res as Response, next);
      }
      expect(next).toHaveBeenCalledTimes(5);
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject requests exceeding rate limit', () => {
      // 发送超过限制的请求
      for (let i = 0; i < 11; i++) {
        rateLimit(req as Request, res as Response, next);
      }
      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.stringContaining('Rate limit'),
        })
      );
    });
  });

  describe('validateRequest', () => {
    let req: Partial<Request>;
    let res: Partial<Response>;
    let next: NextFunction;

    beforeEach(() => {
      req = {
        path: '/api/generate',
        method: 'POST',
        body: {},
      };
      res = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn(),
      };
      next = vi.fn();
    });

    it('should reject missing text', () => {
      validateRequest(req as Request, res as Response, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject text exceeding max length', () => {
      req.body = { text: 'a'.repeat(501) };
      validateRequest(req as Request, res as Response, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    it('should accept valid text', () => {
      req.body = { text: '老板又在群里@我加班' };
      validateRequest(req as Request, res as Response, next);
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });
});
