# Design: Complaint Drama MVP Architecture

## Context
这是一个AI驱动的短视频生成应用，需要整合多个AI服务（LLM、文生图、TTS、视频合成）来实现从一句话到完整短视频的端到端生成。MVP阶段需要快速验证核心价值，同时保持架构的可扩展性。

## Goals / Non-Goals

### Goals
- 快速验证用户对"一句话生成短剧"的接受度
- 实现核心生成流程的端到端打通
- 确保内容安全和合规
- 支持15-30秒竖屏视频输出

### Non-Goals
- 复杂的用户系统和账户管理（MVP阶段）
- 多种视觉风格切换（MVP仅支持一种风格）
- 用户自定义角色形象（MVP使用预设形象）
- 社交功能和UGC生态（后续迭代）

## Decisions

### Decision: 采用Pipeline架构
**What**: 将生成流程设计为线性Pipeline：输入 → 审核 → 剧本生成 → 视觉生成 → 音频生成 → 视频合成 → 输出

**Why**: 
- 流程清晰，易于调试和监控
- 每个步骤可以独立优化和替换
- 符合MVP的简洁原则

**Alternatives considered**:
- 并行处理：虽然可以提升速度，但增加了复杂度，MVP阶段不必要
- 微服务架构：过度设计，MVP阶段单应用足够

### Decision: 使用腾讯云混元（Hunyuan）AI服务
**What**: 通过腾讯云混元SDK调用混元AI服务（LLM、文生图、TTS、内容审核），使用`.env`文件配置SDK连接和模型选项

**Why**:
- 统一使用腾讯云混元生态，降低集成复杂度
- 混元提供完整的AI能力栈（文本、图像、语音）
- 通过`.env`配置灵活选择不同模型（如hunyuan-lite、hunyuan-pro）
- 符合国内合规要求，数据不出境

**Alternatives considered**:
- 多服务商混合（OpenAI + Stable Diffusion + ElevenLabs）：集成复杂，成本管理困难
- 自建模型：成本高、周期长，不适合MVP

### Decision: 异步处理架构
**What**: 用户提交后立即返回，后台异步处理生成任务，通过轮询或WebSocket通知完成

**Why**:
- 生成过程可能需要30秒-2分钟，同步等待体验差
- 可以显示进度，提升用户体验
- 便于重试和错误处理

**Alternatives considered**:
- 同步处理：用户体验差，超时风险高
- 队列系统：MVP阶段可以简化，使用内存队列即可

### Decision: 内容审核前置
**What**: 在生成剧本前先审核用户输入，避免浪费资源生成不当内容

**Why**:
- 节省API调用成本
- 快速反馈，提升用户体验
- 符合合规要求

**Alternatives considered**:
- 后置审核：浪费资源，用户体验差
- 多层审核：MVP阶段前置审核足够

### Decision: 使用TypeScript + Node.js
**What**: 采用TypeScript作为主要开发语言，Node.js作为运行时

**Why**:
- 符合项目技术栈要求
- TypeScript提供类型安全，减少错误
- Node.js生态丰富，易于集成各种API

**Alternatives considered**:
- Python：虽然AI生态更好，但不符合项目技术栈
- 纯JavaScript：缺少类型安全，不利于维护

## Risks / Trade-offs

### Risk: API调用成本高
**Mitigation**: 
- MVP阶段设置每日限额
- 使用缓存减少重复生成
- 监控API调用量

### Risk: 生成质量不稳定
**Mitigation**:
- 设置重试机制
- 提供质量评分，低质量结果允许重新生成
- 收集用户反馈，持续优化prompt

### Risk: 内容审核误判
**Mitigation**:
- 使用多级审核（关键词+模型）
- 提供申诉机制（MVP阶段可简化）
- 记录审核日志，持续优化

### Risk: 视频生成时间长
**Mitigation**:
- 异步处理，显示进度
- 优化生成流程，减少不必要的步骤
- 考虑使用更快的视频合成方案

## Migration Plan
N/A - 这是全新项目，无迁移需求。

## Open Questions
1. ~~具体使用哪些AI服务API？~~ **已确定：使用腾讯云混元SDK**
2. 视频格式和分辨率标准？（建议：1080x1920竖屏，MP4格式）
3. 存储方案？（本地存储 vs 云存储，MVP阶段本地存储足够）
4. 是否需要CDN加速视频分发？（MVP阶段可暂缓）
5. 混元具体模型选择策略？（根据成本和效果选择hunyuan-lite vs hunyuan-pro）