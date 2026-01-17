# 一句话生成吐槽小短剧 - MVP

这是一个AI驱动的短视频生成应用，用户输入一句吐槽，系统自动生成4格竖屏短视频。

## 功能特性

- 🌐 **Web 界面**：现代化深色主题前端，移动端友好
- 📝 用户输入：支持文字输入吐槽内容
- 🔍 内容审核：自动过滤敏感内容（使用腾讯云内容安全）
- 📖 剧本生成：AI将一句话扩展为4格分镜脚本（使用腾讯云混元大模型）
- 🎨 视觉生成：自动生成4张分镜画面
- 🔊 音频生成：TTS生成旁白和对话（使用腾讯云TTS服务）
- 🎬 视频合成：自动合成15-30秒竖屏视频
- 📤 分享导出：生成可下载的视频文件

## 技术栈

- Node.js >= 20.19.0
- TypeScript
- 腾讯云混元SDK (tencentcloud-sdk-nodejs)
- Express.js
- FFmpeg

## 安装

```bash
npm install
```

## 配置

复制 `.env.template` 为 `.env` 并填写配置：

```bash
# 复制模板文件
cp .env.template .env

# 然后编辑 .env 文件，填写实际的配置值
```

详细配置说明请参考 `.env.template` 文件中的注释。

### 腾讯云配置说明

1. **获取密钥**：登录[腾讯云控制台](https://console.cloud.tencent.com/)，创建API密钥
2. **开通服务**：
   - 混元大模型服务
   - 内容安全服务（CMS）
   - 语音合成服务（TTS，如需要）
   - AI绘画服务（如需要）
3. **选择区域**：根据你的服务开通区域选择（如 ap-beijing, ap-shanghai, ap-guangzhou）

## 快速开始

### 1. 验证配置

```bash
npm run verify
```

这会检查你的 `.env` 配置是否正确。

### 2. 健康检查

```bash
npm run health
```

这会检查应用运行所需的所有组件。

### 3. 构建项目

```bash
npm run build
```

### 4. 启动应用

开发模式（自动重载）：
```bash
npm run dev
```

生产模式：
```bash
npm start
```

### 5. 访问 Web 界面

启动应用后，打开浏览器访问：

```
http://localhost:3000
```

即可使用可视化界面生成吐槽短剧！

详细步骤请参考 [QUICKSTART.md](./QUICKSTART.md)

## Web 界面

访问 `http://localhost:3000` 即可使用 Web 界面：

1. **输入吐槽**：在文本框中输入你的吐槽内容
2. **点击生成**：点击"生成吐槽短剧"按钮
3. **查看进度**：实时显示 AI 创作进度
4. **预览下载**：生成完成后可预览和下载视频

特性：
- 🎨 深色现代主题
- 📱 移动端友好的响应式布局
- ⚡ 实时进度展示
- 🎬 内置视频预览器

## API 使用

### 健康检查

```bash
GET /api/health
```

响应：
```json
{
  "status": "ok",
  "timestamp": "2026-01-17T06:00:00.000Z"
}
```

### 生成视频

```bash
POST /api/generate
Content-Type: application/json

{
  "text": "老板又在群里@我加班"
}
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
GET /api/status/:taskId
```

响应：
```json
{
  "status": "processing",
  "progress": 50,
  "stage": "生成画面"
}
```

### 下载视频

```bash
GET /api/download/:taskId
```

## 开发

运行测试：
```bash
npm test
```

运行特定测试：
```bash
npm run test:e2e        # E2E测试
npm run test:error      # 错误场景测试
npm run test:performance # 性能测试
```

生成测试覆盖率报告：
```bash
npm run test:coverage
```

代码检查：
```bash
npm run lint
npm run lint:fix
```

详细测试文档请参考 [TESTING.md](./TESTING.md)

## 注意事项

### API服务依赖

- **混元大模型**：用于剧本生成，必须配置
- **内容安全服务**：用于内容审核，必须配置
- **文生图服务**：如果混元没有直接API，可能需要配置腾讯云AI绘画服务
- **TTS服务**：如果混元没有直接API，可能需要配置腾讯云语音合成服务

### 错误处理

如果某个API服务不可用，系统会：
- 记录错误日志
- 返回明确的错误信息
- 对于内容审核，API失败时会使用关键词过滤作为后备方案

## Docker 部署

### 快速启动

```bash
# 1. 配置环境变量
cp .env.template .env
# 编辑 .env 填写腾讯云密钥

# 2. 构建并启动
docker-compose up -d

# 3. 查看日志
docker-compose logs -f
```

### 手动构建

```bash
# 构建镜像
npm run docker:build

# 或直接使用 docker
docker build -t complaint-drama:latest .

# 运行容器
docker run -d -p 3000:3000 --env-file .env complaint-drama:latest
```

### Docker 命令

```bash
npm run docker:build   # 构建镜像
npm run docker:up      # 启动容器
npm run docker:down    # 停止容器
npm run docker:logs    # 查看日志
```

### 镜像说明

- **基础镜像**: Node.js 20 Alpine (轻量)
- **多阶段构建**: 生产镜像约 200MB
- **包含组件**: FFmpeg, OpenH264, Node.js
- **健康检查**: 自动监控 `/api/health`

## 许可证

MIT
