# Design: Add Lightweight Frontend

## Context
MVP 后端已完成，需要一个用户可用的前端界面。考虑到项目的 MVP 性质和"简单优先"原则，选择最轻量的实现方案。

## Goals / Non-Goals

### Goals
- 提供一个可用的 Web 界面让用户生成吐槽短视频
- 零额外依赖（无 React/Vue/构建工具）
- 单文件部署，与后端同服务器托管
- 移动端友好（竖屏视频场景）

### Non-Goals
- 不追求复杂的 UI 框架
- 不实现用户认证
- 不实现历史记录管理
- 不实现多任务并行

## Decisions

### Decision: 纯 HTML/CSS/JS 单文件方案
**选择**: 将前端代码全部放在 `public/index.html` 单文件中

**理由**:
- 符合项目"简单优先"原则
- 无构建步骤，直接部署
- 易于维护和修改
- 与 Express 静态文件服务完美配合

**替代方案考虑**:
- React/Vue SPA: 过度复杂，需要构建工具
- Next.js: 引入 SSR 复杂度，MVP 不需要
- 模板引擎 (EJS): 增加服务端渲染，不必要

### Decision: 轮询而非 WebSocket
**选择**: 使用 `setInterval` 轮询 `/api/status`（每 2 秒）

**理由**:
- 实现简单，无需额外库
- 任务生成时间约 1-2 分钟，轮询开销可接受
- 避免 WebSocket 连接管理复杂度

**替代方案考虑**:
- WebSocket: 实时性好但增加服务端复杂度
- SSE (Server-Sent Events): 需要修改 API 架构

### Decision: 深色现代主题
**选择**: 使用深色背景 + 霓虹色调的现代设计

**理由**:
- 符合短视频/娱乐场景的调性
- 深色主题减少视觉疲劳
- 与"吐槽"文化的叛逆感相匹配

## Risks / Trade-offs

### 单文件可维护性
- **风险**: 代码量增长后单文件难以维护
- **缓解**: MVP 阶段保持功能精简；后续可拆分

### 轮询性能
- **风险**: 高并发时轮询请求过多
- **缓解**: MVP 阶段用户量有限；后续可切换到 WebSocket

## File Structure

```
public/
└── index.html    # 单页面应用（HTML + CSS + JS）

src/api/index.ts  # 修改：添加 CORS + 静态文件服务
```

## API Changes

```typescript
// 添加到 src/api/index.ts
import cors from 'cors';
import path from 'path';

app.use(cors());
app.use(express.static(path.join(__dirname, '../../public')));
```

## Open Questions
- [x] 是否需要添加加载动画？→ 是，增强用户体验
- [x] 视频预览是否需要自动播放？→ 否，让用户主动控制
