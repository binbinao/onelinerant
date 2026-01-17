import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { runPipeline, PipelineProgress } from '../core/pipeline.js';
import { getConfig } from '../config/index.js';
import { rateLimit, validateRequest } from './middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS 支持
app.use(cors());

// 静态文件服务
app.use(express.static(path.join(__dirname, '../../public')));

app.use(express.json());
app.use(rateLimit);
app.use(validateRequest);

// 健康检查接口
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

interface GenerateRequest {
  text: string;
}

interface GenerateResponse {
  success: boolean;
  taskId?: string;
  error?: string;
}

interface StatusResponse {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress?: number;
  stage?: string;
  videoPath?: string;
  error?: string;
}

// 简单的任务存储（MVP阶段使用内存）
const tasks = new Map<string, { status: string; progress?: PipelineProgress; result?: any }>();

app.post('/api/generate', async (req: Request, res: Response<GenerateResponse>) => {
  try {
    const { text }: GenerateRequest = req.body;
    // 验证已在middleware中完成

    const taskId = `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    tasks.set(taskId, { status: 'pending' });

    // 异步处理
    runPipeline(text, (progress) => {
      const task = tasks.get(taskId);
      if (task) {
        task.status = 'processing';
        task.progress = progress;
      }
    }).then((result) => {
      const task = tasks.get(taskId);
      if (task) {
        task.status = result.success ? 'completed' : 'failed';
        task.result = result;
      }
    }).catch((error) => {
      const task = tasks.get(taskId);
      if (task) {
        task.status = 'failed';
        task.result = { success: false, error: error.message };
      }
    });

    res.json({
      success: true,
      taskId,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.get('/api/status/:taskId', (req: Request, res: Response<StatusResponse>): void => {
  const { taskId } = req.params;
  const task = tasks.get(taskId);

  if (!task) {
    res.status(404).json({
      status: 'failed',
      error: 'Task not found',
    });
    return;
  }

  const response: StatusResponse = {
    status: task.status as any,
  };

  if (task.progress) {
    response.progress = task.progress.progress;
    response.stage = task.progress.stage;
  }

  if (task.result) {
    if (task.result.success && task.result.videoPath) {
      response.videoPath = task.result.videoPath;
    } else if (task.result.error) {
      response.error = task.result.error;
    }
  }

  res.json(response);
});

app.get('/api/download/:taskId', (req: Request, res: Response): void => {
  const { taskId } = req.params;
  const task = tasks.get(taskId);

  if (!task || !task.result?.success || !task.result.videoPath) {
    res.status(404).json({ error: 'Video not found' });
    return;
  }

  res.download(task.result.videoPath, 'complaint-drama.mp4', (err) => {
    if (err) {
      res.status(500).json({ error: 'Download failed' });
    }
  });
});

export function startServer(): void {
  const config = getConfig();
  const port = config.port;

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}
