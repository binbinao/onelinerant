import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}

const rateLimitStore: RateLimitStore = {};
const RATE_LIMIT = 10; // 每分钟10个请求
const RATE_WINDOW = 60 * 1000; // 1分钟

export function rateLimit(req: Request, res: Response, next: NextFunction): void {
  const clientId = req.ip || 'unknown';
  const now = Date.now();

  // 清理过期记录
  for (const key in rateLimitStore) {
    if (rateLimitStore[key].resetTime < now) {
      delete rateLimitStore[key];
    }
  }

  // 检查限流
  if (!rateLimitStore[clientId]) {
    rateLimitStore[clientId] = { count: 1, resetTime: now + RATE_WINDOW };
    return next();
  }

  if (rateLimitStore[clientId].resetTime < now) {
    rateLimitStore[clientId] = { count: 1, resetTime: now + RATE_WINDOW };
    return next();
  }

  if (rateLimitStore[clientId].count >= RATE_LIMIT) {
    res.status(429).json({
      success: false,
      error: 'Rate limit exceeded. Please try again later.',
    });
    return;
  }

  rateLimitStore[clientId].count++;
  next();
}

export function validateRequest(req: Request, res: Response, next: NextFunction): void {
  if (req.path === '/api/generate' && req.method === 'POST') {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Missing or invalid text input',
      });
      return;
    }

    if (text.length > 500) {
      res.status(400).json({
        success: false,
        error: 'Text input exceeds maximum length of 500 characters',
      });
      return;
    }
  }

  next();
}
