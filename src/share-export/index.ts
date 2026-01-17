import * as fs from 'fs/promises';
import * as path from 'path';

export interface ShareExportResult {
  success: boolean;
  downloadPath?: string;
  error?: string;
}

export async function prepareVideoForDownload(videoPath: string, outputDir: string): Promise<ShareExportResult> {
  try {
    await fs.mkdir(outputDir, { recursive: true });
    const filename = path.basename(videoPath);
    const downloadPath = path.join(outputDir, filename);
    
    // 复制视频文件到下载目录
    await fs.copyFile(videoPath, downloadPath);
    
    return {
      success: true,
      downloadPath,
    };
  } catch (error) {
    return {
      success: false,
      error: `Failed to prepare video for download: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}
