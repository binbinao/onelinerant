# Change: Initialize Complaint Drama MVP

## Why
微短剧和吐槽文化正在流行，用户习惯在碎片时间消费"短、快、爽"的内容。AI技术（LLM、文生图、TTS、视频合成）的成熟使得"一句话生成吐槽小短剧"成为可能。这个MVP将验证用户是否喜欢"把糟心事拍成短剧"的形式，为后续迭代奠定基础。

## What Changes
- **ADDED**: 用户输入能力 - 支持语音和文字输入吐槽内容
- **ADDED**: 剧本生成能力 - LLM将一句话扩展为4格分镜脚本
- **ADDED**: 视觉生成能力 - 文生图模型生成4张分镜画面
- **ADDED**: 视频合成能力 - 将静态图转为15-30秒竖屏短视频
- **ADDED**: 音频生成能力 - TTS生成旁白和对话配音
- **ADDED**: 内容审核能力 - 过滤敏感词和不当内容
- **ADDED**: 分享导出能力 - 生成可分享的视频文件
- **ADDED**: 配置管理能力 - 通过`.env`文件配置腾讯云混元SDK和模型选项

## Impact
- **Affected specs**: 8个新能力（user-input, script-generation, visual-generation, video-synthesis, audio-generation, content-moderation, share-export, config-management）
- **Affected code**: 全新项目，无现有代码影响
- **External dependencies**: 
  - 腾讯云混元SDK（用于LLM剧本生成、文生图、TTS、内容审核）
  - 视频合成库/服务（如FFmpeg）
  - 环境配置：通过`.env`文件配置混元SDK连接和模型选项
