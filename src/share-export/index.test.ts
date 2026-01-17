import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { prepareVideoForDownload } from './index.js';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

describe('Share Export', () => {
  let testDir: string;
  let sourceDir: string;
  let outputDir: string;
  let testVideoPath: string;

  beforeEach(async () => {
    testDir = path.join(os.tmpdir(), `test-share-${Date.now()}`);
    sourceDir = path.join(testDir, 'source');
    outputDir = path.join(testDir, 'output');

    await fs.mkdir(sourceDir, { recursive: true });

    // 创建测试视频文件
    testVideoPath = path.join(sourceDir, 'test-video.mp4');
    await fs.writeFile(testVideoPath, 'fake video content for testing');
  });

  afterEach(async () => {
    try {
      await fs.rm(testDir, { recursive: true, force: true });
    } catch {
      // 忽略清理错误
    }
  });

  describe('prepareVideoForDownload', () => {
    it('should copy video to download directory', async () => {
      const result = await prepareVideoForDownload(testVideoPath, outputDir);

      expect(result.success).toBe(true);
      expect(result.downloadPath).toBeDefined();

      // 验证文件已复制
      const copiedContent = await fs.readFile(result.downloadPath!, 'utf-8');
      expect(copiedContent).toBe('fake video content for testing');
    });

    it('should create output directory if not exists', async () => {
      await prepareVideoForDownload(testVideoPath, outputDir);

      const stats = await fs.stat(outputDir);
      expect(stats.isDirectory()).toBe(true);
    });

    it('should preserve original filename', async () => {
      const result = await prepareVideoForDownload(testVideoPath, outputDir);

      expect(result.downloadPath).toContain('test-video.mp4');
    });

    it('should handle non-existent source file', async () => {
      const nonExistentPath = path.join(sourceDir, 'non-existent.mp4');
      const result = await prepareVideoForDownload(nonExistentPath, outputDir);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Failed to prepare video');
    });

    it('should handle different video filenames', async () => {
      const customVideoPath = path.join(sourceDir, 'my-custom-video-123.mp4');
      await fs.writeFile(customVideoPath, 'another video');

      const result = await prepareVideoForDownload(customVideoPath, outputDir);

      expect(result.success).toBe(true);
      expect(result.downloadPath).toContain('my-custom-video-123.mp4');
    });

    it('should overwrite existing file with same name', async () => {
      // 先创建输出目录和同名文件
      await fs.mkdir(outputDir, { recursive: true });
      const existingFile = path.join(outputDir, 'test-video.mp4');
      await fs.writeFile(existingFile, 'old content');

      // 复制新文件
      const result = await prepareVideoForDownload(testVideoPath, outputDir);

      expect(result.success).toBe(true);
      const newContent = await fs.readFile(result.downloadPath!, 'utf-8');
      expect(newContent).toBe('fake video content for testing');
    });
  });
});
