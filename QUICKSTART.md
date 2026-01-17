# 快速开始指南

本指南将帮助你快速启动和运行"一句话生成吐槽小短剧"应用。

## 前置要求

- Node.js >= 20.19.0
- npm 或 yarn
- 腾讯云账号（已开通混元大模型服务）
- FFmpeg（用于视频合成）

## 安装FFmpeg

### macOS
```bash
brew install ffmpeg
```

### Ubuntu/Debian
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

### CentOS/RHEL
```bash
sudo yum install ffmpeg
```

## 快速启动步骤

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
# 复制模板文件
cp .env.template .env

# 编辑 .env 文件，填写你的腾讯云配置
# 至少需要配置：
# - TENCENT_SECRET_ID
# - TENCENT_SECRET_KEY
# - TENCENT_REGION
```

### 3. 验证配置

```bash
npm run verify
```

这会检查你的配置是否正确。

### 4. 健康检查

```bash
npm run health
```

这会检查应用运行所需的所有组件。

### 5. 构建项目

```bash
npm run build
```

### 6. 启动应用

开发模式（自动重载）：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

应用将在 `http://localhost:3000` 启动。

## 测试API

### 生成视频

```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"text": "老板又在群里@我加班"}'
```

响应：
```json
{
  "success": true,
  "taskId": "task-1234567890-abc123"
}
```

### 查询状态

```bash
curl http://localhost:3000/api/status/task-1234567890-abc123
```

### 下载视频

```bash
curl http://localhost:3000/api/download/task-1234567890-abc123 \
  -o output-video.mp4
```

## 常见问题

### 1. 配置验证失败

**问题**：运行 `npm run verify` 时提示配置错误

**解决**：
- 检查 `.env` 文件是否存在
- 确认所有必填项都已填写
- 检查密钥格式是否正确

### 2. SDK初始化失败

**问题**：提示 SDK 客户端初始化失败

**解决**：
- 确认已安装 `tencentcloud-sdk-nodejs`
- 运行 `npm install` 重新安装依赖
- 检查网络连接

### 3. FFmpeg未找到

**问题**：视频合成失败，提示找不到 FFmpeg

**解决**：
- 确认已安装 FFmpeg
- 检查 FFmpeg 是否在 PATH 中：`which ffmpeg`
- 如果不在 PATH 中，需要配置环境变量

### 4. API调用失败

**问题**：生成视频时提示 API 调用失败

**解决**：
- 检查腾讯云服务是否已开通
- 确认 API 密钥是否正确
- 检查账户余额和配额
- 查看控制台日志获取详细错误信息

## 下一步

- 查看 [README.md](./README.md) 了解详细功能
- 查看 [TESTING.md](./TESTING.md) 了解测试方法
- 查看 `.env.template` 了解所有配置选项

## 获取帮助

如果遇到问题：
1. 检查日志输出
2. 运行 `npm run health` 进行健康检查
3. 查看文档和错误信息
4. 检查腾讯云服务状态
