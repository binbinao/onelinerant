# Change: Add Lightweight Frontend

## Why
MVP 后端 API 已完成并验证通过，用户可以通过 `curl` 命令生成吐槽短视频。但终端用户无法直接使用命令行，需要一个简单、轻量的 Web 界面来：
1. 让用户输入吐槽内容
2. 实时显示生成进度
3. 预览和下载生成的视频

## What Changes
- **ADDED**: Web 前端界面能力 - 提供单页面应用供用户交互
  - 输入表单：文本输入框 + 提交按钮
  - 进度展示：实时显示当前阶段和百分比
  - 视频预览：生成完成后展示视频播放器
  - 下载按钮：一键下载生成的视频
- **MODIFIED**: API 接口增强 - 添加 CORS 支持和静态文件服务

## Impact
- **Affected specs**: 
  - 新增: web-frontend（前端界面能力）
  - 修改: API 配置（CORS、静态文件服务）
- **Affected code**: 
  - `src/api/index.ts` - 添加 CORS 和静态文件中间件
  - `public/` - 新增前端静态文件目录
- **External dependencies**: 无新增外部依赖（纯 HTML/CSS/JS 实现）

## API Summary (Current)

| Method | Endpoint | Description | Request | Response |
|--------|----------|-------------|---------|----------|
| POST | `/api/generate` | 提交生成任务 | `{ "text": "吐槽内容" }` | `{ "success": true, "taskId": "..." }` |
| GET | `/api/status/:taskId` | 查询任务状态 | - | `{ "status": "...", "progress": N, "stage": "..." }` |
| GET | `/api/download/:taskId` | 下载视频 | - | video/mp4 文件流 |

## Design Decisions
- **无框架方案**: 使用纯 HTML + CSS + Vanilla JavaScript，避免增加构建复杂度
- **单文件前端**: 将所有前端代码放在单个 `index.html` 中，简化部署
- **内嵌样式**: CSS 内嵌于 HTML，无需额外资源加载
- **轮询状态**: 使用简单的定时器轮询 `/api/status`，避免 WebSocket 复杂度
